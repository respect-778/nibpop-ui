from pathlib import Path
import json

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

FOLDER=Path(__file__).parent.resolve()
CHROME=r'C:\Program Files\Google\Chrome\Application\chrome.exe'
FRAMES={'punch':(0,63,72,150),'index26':(0,52,104,150),'lumen':(0,60,123,150),'parcel':(0,67,114,150),'grove':(0,85,99,180),'tempo':(0,60,90,150)}
PORTRAIT={'lumen','tempo'}


def seek(page,frame):
    page.evaluate('(frame)=>window.reviewFrame(frame)',frame)


def state(page, selector, text):
    assert page.locator(selector).text_content()==text, (selector,page.locator(selector).text_content(),text)


def step_check(page,name):
    if name=='punch':
        seek(page,63)
        assert page.locator('#add').evaluate('(e)=>e.style.transform')=='translate(9px, 9px)'
        state(page,'#bag','0')
        seek(page,68)
        state(page,'#bag','1')
        assert page.locator('#can').evaluate('(e)=>e.style.transform').startswith('translateY(-')
    if name=='index26':
        for frame,idx in ((48,1),(96,2)):
            seek(page,frame)
            assert page.locator('.entry').nth(idx).get_attribute('aria-pressed')=='true'
        seek(page,150)
        assert page.locator('#spokes').get_attribute('transform')=='rotate(60)'
    if name=='lumen':
        seek(page,119)
        assert page.locator('#toggle').get_attribute('aria-label')=='Pause'
        seek(page,120)
        assert page.locator('#toggle').get_attribute('aria-label')=='Play'
        transforms = [page.locator(sel).evaluate('(e)=>e.style.transform') for sel in ('#disc','#blue')]
        seek(page,150)
        assert page.locator('#disc').evaluate('(e)=>e.style.transform')==transforms[0]
        assert page.locator('#blue').evaluate('(e)=>e.style.transform')!=transforms[1]
        assert page.locator('#wave').get_attribute('aria-valuenow')=='75'
    if name=='parcel':
        for frame,filled in ((24,0),(33,2),(69,10),(114,20),(150,20)):
            seek(page,frame)
            assert page.locator('#progress .active').count()==filled
            state(page,'#percent',f'{filled*5}%')
        assert page.locator('#doc').is_hidden()
        assert page.locator('#check').is_visible()
    if name=='grove':
        seek(page,72)
        state(page,'#pageNum','01 / 02')
        seek(page,99)
        state(page,'#pageNum','02 / 02')
        assert page.locator('#strip').evaluate('(e)=>e.style.transform')=='translateX(-680px)'
    if name=='tempo':
        for frame,count,percentage in ((30,'0','0.0%'),(60,'4,210','42.1%'),(90,'8,420','84.2%')):
            seek(page,frame)
            state(page,'#count',count)
            state(page,'#ratio',percentage)


def click_check(page,name):
    page.evaluate("document.getElementById('replay').click()")
    if name=='punch':
        page.wait_for_timeout(900)
        page.locator('#add').click()
        page.wait_for_function("document.querySelector('#bag').textContent==='1'")
        state(page,'#add','Added ✓')
    if name=='index26':
        page.locator('.entry').nth(2).click()
        page.wait_for_function("document.querySelector('#spokes').getAttribute('transform')==='rotate(60)'")
        state(page,'#ordinal','03')
    if name=='lumen':
        page.wait_for_timeout(900)
        page.locator('#toggle').click()
        page.wait_for_function("document.querySelector('#toggle').getAttribute('aria-label')==='Pause'")
        page.locator('#toggle').click()
        page.wait_for_function("document.querySelector('#toggle').getAttribute('aria-label')==='Play'")
        page.locator('#next').click()
        page.wait_for_function("document.querySelector('#track').textContent==='Over Water'")
    if name=='parcel':
        page.wait_for_function("document.querySelector('#percent').textContent==='100%'",timeout=5000)
        page.locator('#restart').click()
        page.wait_for_function("document.querySelector('#percent').textContent==='0%'")
        page.wait_for_function("document.querySelector('#percent').textContent==='100%'",timeout=4000)
    if name=='grove':
        page.wait_for_function("document.querySelector('#pageNum').textContent==='02 / 02'")
        page.locator('#left').click()
        page.wait_for_function("document.querySelector('#strip').style.transform==='translateX(0px)'")
        page.locator('#right').click()
        page.wait_for_function("document.querySelector('#strip').style.transform==='translateX(-680px)'")
    if name=='tempo':
        page.wait_for_function("document.querySelector('#count').textContent==='8,420'")
        page.locator('#activity').click()
        page.wait_for_function("Number(document.querySelector('#count').textContent.replace(',',''))<100")
        page.wait_for_function("document.querySelector('#count').textContent==='8,420'")


def check_long_copy(page,name):
    seek(page, FRAMES[name][-1])
    result=page.evaluate('''()=>{
      const longCopy='A SEASONAL COLLECTION OF BRIGHTLY COLORED OBJECTS';
      const targets=[...document.querySelectorAll('[data-fit]')];
      targets.forEach(el=>el.textContent=longCopy);
      fitText();
      return targets.map(el=>{
        const range=document.createRange(); range.selectNodeContents(el);
        return [el.id, range.getBoundingClientRect().width, Number(el.dataset.fit)];
      });
    }''')
    assert all(actual<=limit+4 for _,actual,limit in result),(name,result)


def main():
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=CHROME,args=['--disable-background-networking'])
        geometry={}
        for name,frames in FRAMES.items():
            width,height=(1080,1350) if name in PORTRAIT else (1920,1080)
            context=browser.new_context(viewport={'width':width,'height':height},offline=True)
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda error: errors.append(str(error)))
            page.goto((FOLDER/f'{name}.html').as_uri()+'?capture',wait_until='load')
            for frame in frames:
                seek(page,frame)
                screenshot=FOLDER/f'{name}-{frame:03d}.png'
                page.screenshot(path=screenshot)
                with Image.open(screenshot) as captured:
                    assert captured.size==(width,height)
            step_check(page,name)
            geometry[name]=page.locator('[data-fit]').evaluate_all('(els)=>els.map(el=>[el.textContent,el.scrollWidth,el.clientWidth,el.style.fontSize])')
            if name=='punch':
                seek(page,63)
                button=page.locator('#add').bounding_box()
                pointer=page.locator('#pointer').bounding_box()
                assert button['x']<=pointer['x']+5<=button['x']+button['width'],(button,pointer)
                assert button['y']<=pointer['y']+4<=button['y']+button['height'],(button,pointer)
            click_check(page,name)
            check_long_copy(page,name)
            assert not errors,errors
            context.close()
            print(f'{name}: timing and interaction checks passed')
        print(json.dumps(geometry,ensure_ascii=True))
    tile_width,tile_height=450,304
    for position,filename in ((-1,'overview.png'),(1,'motion-overview.png')):
        grid=Image.new('RGB',(tile_width*3,tile_height*2),'#191b21')
        labels=ImageDraw.Draw(grid)
        for index,(name,frames) in enumerate(FRAMES.items()):
            number=frames[position]
            with Image.open(FOLDER/f'{name}-{number:03d}.png') as frame:
                frame.thumbnail((tile_width-24,tile_height-34))
                x,y=index%3*tile_width,index//3*tile_height
                grid.paste(frame,(x+(tile_width-frame.width)//2,y+9))
                label=name if position<0 else f'{name} / {number/30:.3f} s'
                labels.text((x+14,y+tile_height-19),label,fill='#ffffff')
        grid.save(FOLDER/filename)


if __name__=='__main__':
    main()
