"""Generate the preview holiday snapshot. Requires korean-lunar-calendar.
Sources: Nager.Date KR (observed holidays), Korean lunar calendar conversion.
Future temporary holidays and elections require refreshing this snapshot.
"""
import concurrent.futures, datetime, json, urllib.request
from pathlib import Path
from korean_lunar_calendar import KoreanLunarCalendar
YEARS=range(2026,2031)
FIXED={'01-01':'신정','03-01':'삼일절','05-05':'어린이날','06-06':'현충일','08-15':'광복절','10-03':'개천절','10-09':'한글날','12-25':'성탄절'}
def generate(year):
    result={f'{year}-{k}':v for k,v in FIXED.items()}
    def lunar(month,day):
        calendar=KoreanLunarCalendar()
        assert calendar.setLunarDate(year,month,day,False)
        return datetime.date.fromisoformat(calendar.SolarIsoFormat())
    seol=lunar(1,1);chuseok=lunar(8,15)
    for base,name in [(seol,'설날'),(chuseok,'추석')]:
        for delta in [-1,0,1]:
            result[str(base+datetime.timedelta(days=delta))]=name if delta==0 else f'{name} 연휴'
    result[str(lunar(4,8))]='부처님 오신 날'
    observed=json.load(urllib.request.urlopen(f'https://date.nager.at/api/v3/PublicHolidays/{year}/KR',timeout=30))
    for row in observed:
        key=row['date'];name=row['localName']
        if key in result: continue
        # An observed date whose underlying holiday already exists is a substitute.
        normal=name.replace('크리스마스','성탄절').replace('새해','신정').replace('3·1절','삼일절')
        if normal in result.values(): name='대체공휴일'
        result[key]=name
    return result
if __name__=='__main__':
    dates={}
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        for result in pool.map(generate,YEARS): dates.update(result)
    data={'years':list(YEARS),'source':'https://date.nager.at / korean-lunar-calendar','updatedAt':datetime.date.today().isoformat(),'dates':dict(sorted(dates.items()))}
    Path('holidays.js').write_text('// Holiday snapshot; refresh for newly announced temporary holidays.\nwindow.KoreanHolidays = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
    print('Generated',len(dates),'holiday dates')
    print({k:v for k,v in dates.items() if k.startswith('2026')})
