from datetime import date

import requests
from bs4 import BeautifulSoup

from ..models import ShowtimeData
from .base import USER_AGENT, BaseAdapter, CrawlError, parse_hm

ENDPOINT = "https://www.megabox.co.kr/on/oh/ohc/Brch/schedulePage.do"
DISCOVERY = "https://www.megabox.co.kr/on/oh/ohb/SimpleBooking/selectBokdList.do"
AREAS = {"10", "30"}  # 10=서울, 30=경기 (35=인천 등 제외)
# 지점 목록 조회 실패 시 대체 지점 — 서울: 코엑스, 강남 / 경기: 수원, 킨텍스, 동탄, 하남스타필드
FALLBACK_BRANCHES = ["1351", "1372", "0051", "4112", "4451", "4651"]


def clean(text: str | None) -> str:
    """HTML 엔티티/태그가 섞인 상영관·영화명 정제"""
    return BeautifulSoup(text or "", "html.parser").get_text(" ", strip=True)


class MegaboxAdapter(BaseAdapter):
    chain = "megabox"
    label = "메가박스"

    def fetch(self, day: date) -> list[ShowtimeData]:
        de = day.strftime("%Y%m%d")
        items: list[ShowtimeData] = []
        with requests.Session() as s:
            s.proxies.update(self.requests_proxies or {})
            s.headers.update({"User-Agent": USER_AGENT, "Referer": "https://www.megabox.co.kr/"})
            for brch in self._branches(s, de):
                try:
                    items += self._branch_items(s, de, day, brch)
                except Exception:  # noqa: BLE001 - 한 지점 실패가 나머지 지점 수집을 막지 않도록
                    continue
        if not items:
            raise CrawlError("메가박스 상영 시간표가 비어 있습니다.")
        return items

    def _branches(self, s: requests.Session, de: str) -> list[str]:
        """서울/경기 전 지점 번호 조회 (휴관·예매불가 지점 제외). 실패 시 대표 지점 목록."""
        body = {"playDe": de, "incomeMovieNo": "", "onLoad": "Y", "sellChnlCd": "",
                "incomeTheabKindCd": "", "incomeBrchNo1": "", "incomePlayDe": ""}
        try:
            res = s.post(DISCOVERY, json=body, timeout=self.timeout)
            res.raise_for_status()
            branches = [str(b["brchNo"]) for b in (res.json().get("areaBrchList") or [])
                        if b.get("areaCd") in AREAS and b.get("brchBokdUnableAt") != "Y"
                        and "휴관" not in clean(b.get("brchNm"))]
            return branches or FALLBACK_BRANCHES
        except Exception:  # noqa: BLE001
            return FALLBACK_BRANCHES

    def _branch_items(self, s: requests.Session, de: str, day: date, brch: str) -> list[ShowtimeData]:
        body = {"masterType": "brch", "detailType": "area", "brchNo": brch, "firstAt": "Y",
                "brchNo1": brch, "crtDe": de, "playDe": de}
        res = s.post(ENDPOINT, json=body, timeout=self.timeout)
        res.raise_for_status()
        items = []
        for m in (res.json().get("megaMap") or {}).get("movieFormList") or []:
            poster = m.get("moviePosterImg")
            items.append(ShowtimeData(
                chain=self.chain,
                external_id=f"{m['playSchdlNo']}",
                theater=f"메가박스 {clean(m.get('brchNm'))}".strip(),
                screen=clean(m.get("theabExpoNm")),
                movie_title=clean(m.get("movieNm")),
                rating=m.get("admisClassCdNm"),
                start_at=parse_hm(day, m["playStartTime"]),
                end_at=parse_hm(day, m["playEndTime"]) if m.get("playEndTime") else None,
                total_seats=int(m.get("totSeatCnt") or 0),
                available_seats=int(m.get("restSeatCnt") or 0),
                poster_url=f"https://www.megabox.co.kr{poster.replace('_150.', '_420.')}" if poster else None,
                booking_url=f"https://www.megabox.co.kr/booking?brchNo={brch}&playDe={de}",
            ))
        return items
