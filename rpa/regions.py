"""지역 구분: 서울 / 경기 / 인천.

수집 대상이 수도권 극장이므로 극장명 키워드로 지역을 판별한다.
극장명이 어느 키워드에도 해당하지 않으면 서울로 간주한다.
"""

REGION_LABELS = {"seoul": "서울", "gyeonggi": "경기", "incheon": "인천"}
REGIONS = list(REGION_LABELS)

# 경기/인천 키워드에 걸리지만 실제로는 서울 소재인 극장명 예외 (롯데시네마 김포공항: 서울 강서구)
SEOUL_EXCEPTIONS = ("김포공항",)

REGION_KEYWORDS = {
    "incheon": (
        "인천", "부평", "송도", "계양", "주안", "청라", "검단", "연수", "도화", "학익", "영종", "스퀘어원",
    ),
    "gyeonggi": (
        "수원", "인계", "호매실", "동수원", "북수원", "서수원",
        "성남", "분당", "판교", "모란", "서현", "야탑", "오리", "위례",
        "수지", "용인", "기흥", "동탄", "동백", "죽전", "향남", "병점", "화성", "봉담", "오산",
        "고양", "일산", "백석", "행신", "화정", "킨텍스", "라페스타",
        "파주", "운정", "야당", "문산",
        "부천", "역곡", "소풍", "시흥", "정왕", "배곧", "안산", "고잔", "광명",
        "안양", "평촌", "범계", "인덕원", "금정", "산본",
        "의정부", "양주", "남양주", "별내", "구리", "진접", "호평", "다산",
        "김포", "운양", "하남", "미사", "광교", "상현", "경기광주", "곤지암",
        "평택", "송탄", "이천", "안성", "포천",
    ),
}


def region_of(theater: str) -> str:
    """극장명 → seoul | gyeonggi | incheon"""
    name = (theater or "").replace(" ", "")
    if any(k in name for k in SEOUL_EXCEPTIONS):
        return "seoul"
    for region in ("incheon", "gyeonggi"):
        if any(k in name for k in REGION_KEYWORDS[region]):
            return region
    return "seoul"
