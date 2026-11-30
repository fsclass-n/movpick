import json
from datetime import date

import requests

from ..models import ShowtimeData
from ..regions import region_of
from .base import USER_AGENT, BaseAdapter, CrawlError, parse_hm

ENDPOINT = "https://www.lottecinema.co.kr/LCWS/Ticketing/TicketingData.aspx"
CINEMA_LIST = "https://www.lottecinema.co.kr/LCWS/Cinema/CinemaData.aspx"
# 지점 목록 조회 실패 시 대체 지점 — 서울: 월드타워, 건대입구 / 경기: 수원(수원역), 동탄, 광교, 하남미사
FALLBACK_CINEMAS = ["1|0001|1016", "1|0001|1004", "1|0002|3024", "1|0002|3048", "1|0002|3030", "1|0002|9129"]


class LotteAdapter(BaseAdapter):
    chain = "lotte"
    label = "롯데시네마"

    def fetch(self, day: date) -> list[ShowtimeData]:
        items: list[ShowtimeData] = []
        with requests.Session() as s:
            s.proxies.update(self.requests_proxies or {})
            s.headers.update({"User-Agent": USER_AGENT, "Referer": "https://www.lottecinema.co.kr/"})
            for cinema in self._cinemas(s):
                try:
                    items += self._cinema_items(s, day, cinema)
                except Exception:  # noqa: BLE001 - 한 지점 실패가 나머지 지점 수집을 막지 않도록
                    continue
        if not items:
            raise CrawlError("롯데시네마 상영 시간표가 비어 있습니다.")
        return items

    def _cinemas(self, s: requests.Session) -> list[str]:
        """서울(0001)·경기(0002) 상영관 목록 조회. 0002 는 인천과 혼합이므로 지점명으로 인천 제외."""
        param = {"MethodName": "GetCinemaItems", "channelType": "HO", "osType": "W",
                 "osVersion": USER_AGENT, "divisionCode": "1", "detailDivisionCode": "0001",
                 "memberOnNo": "0"}
        try:
            res = s.post(CINEMA_LIST, data={"paramList": json.dumps(param)}, timeout=self.timeout)
            res.raise_for_status()
            cinemas = []
            for i in (res.json().get("Cinemas") or {}).get("Items") or []:
                dd = str(i.get("DetailDivisionCode") or "")
                if dd == "0001" or (dd == "0002" and region_of(f"롯데시네마 {i.get('CinemaNameKR')}") == "gyeonggi"):
                    cinemas.append(f"{i['DivisionCode']}|{dd}|{i['CinemaID']}")
            return cinemas or FALLBACK_CINEMAS
        except Exception:  # noqa: BLE001
            return FALLBACK_CINEMAS

    def _cinema_items(self, s: requests.Session, day: date, cinema: str) -> list[ShowtimeData]:
        param = {"MethodName": "GetPlaySequence", "channelType": "HO", "osType": "W",
                 "osVersion": USER_AGENT, "playDate": day.isoformat(), "cinemaID": cinema,
                 "representationMovieCode": ""}
        res = s.post(ENDPOINT, data={"paramList": json.dumps(param)}, timeout=self.timeout)
        res.raise_for_status()
        items = []
        for m in (res.json().get("PlaySeqs") or {}).get("Items") or []:
            items.append(ShowtimeData(
                chain=self.chain,
                external_id=f"{m['CinemaID']}-{m['ScreenID']}-{m['PlayDt']}-{m['PlaySequence']}",
                theater=f"롯데시네마 {m.get('CinemaNameKR', '')}".strip(),
                screen=m.get("ScreenNameKR") or "",
                movie_title=m.get("MovieNameKR") or "",
                rating=m.get("ViewGradeNameKR"),
                start_at=parse_hm(day, m["StartTime"]),
                end_at=parse_hm(day, m["EndTime"]) if m.get("EndTime") else None,
                total_seats=int(m.get("TotalSeatCount") or 0),
                available_seats=int(m.get("BookingSeatCount") or 0),
                poster_url=(m.get("PosterURL") or "").replace("http://", "https://") or None,
                booking_url="https://www.lottecinema.co.kr/NLCHS/Ticketing",
            ))
        return items
