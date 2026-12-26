from pathlib import Path
from playwright.sync_api import sync_playwright
import math, shutil
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for mode, options in [('desktop',{'viewport':{'width':1280,'height':800}}),('touch',{'viewport':{'width':900,'height':600},'has_touch':True,'is_mobile':True})]:
        page=browser.new_page(**options); errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
        try:
            page.goto((root/'dist/index.html').as_uri());page.wait_for_selector('#game[data-ready=true]',timeout=30000);page.wait_for_timeout(450)
            assert page.locator('#game').get_attribute('data-renderer')=='three', mode
            assert page.locator('#game').get_attribute('data-physics')=='rapier', mode
            assert page.locator('#minimap').is_visible(), mode
            page.wait_for_function("() => document.querySelector('#game').dataset.npcCount==='2' && Number(document.querySelector('#game').dataset.npcTravel)>.30",timeout=15000)
            assert page.locator('.npc-marker').count()==2
            assert page.locator('#game').get_attribute('data-quality')=='medium'
            page.locator('#graphics').select_option('low')
            page.wait_for_function("() => document.querySelector('#game').dataset.quality==='low'")
            page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000)
            assert page.locator('#graphics').input_value()=='low'
            page.locator('#graphics').select_option('high')
            page.wait_for_function("() => document.querySelector('#game').dataset.quality==='high'")
            page.wait_for_timeout(250)
            page.locator('#graphics').select_option('medium')
            page.wait_for_timeout(450)
            assert page.locator('#level').inner_text()=='1'
            assert page.locator('#skill-points').inner_text()=='0'
            assert page.locator('#interact').is_enabled(), mode
            page.locator('#interact').click();assert page.locator('#dialog').is_visible();assert 'Mira' in page.locator('#dialog-title').inner_text();assert page.locator('#xp').inner_text()=='20'
            travel=page.locator('#game').get_attribute('data-npc-travel');page.wait_for_timeout(500);assert page.locator('#game').get_attribute('data-npc-travel')==travel,'NPCs should pause during dialogue'
            page.locator('#close-dialog').click()
            page.locator('#interact').click();assert page.locator('#xp').inner_text()=='20';page.locator('#close-dialog').click()
            def pos():return tuple(float(page.locator('#game').get_attribute('data-'+axis)) for axis in ('x','z'))
            page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000);page.wait_for_timeout(450);assert page.locator('#xp').inner_text()=='20', 'save reload'
            before=pos()
            if mode=='desktop':
                page.keyboard.down('d')
                try:page.wait_for_function("p => Math.hypot(Number(document.querySelector('#game').dataset.x)-p[0],Number(document.querySelector('#game').dataset.z)-p[1])>.35",arg=list(before),timeout=10000)
                finally:page.keyboard.up('d')
            else:
                s=page.locator('#stick');assert s.is_visible();b=s.bounding_box();client=page.context.new_cdp_session(page)
                x=b['x']+b['width']*.85;y=b['y']+b['height']*.5
                client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':1}]})
                try:page.wait_for_function("p => Math.hypot(Number(document.querySelector('#game').dataset.x)-p[0],Number(document.querySelector('#game').dataset.z)-p[1])>.35",arg=list(before),timeout=10000)
                finally:client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            after=pos();assert math.dist(before,after)>.25,(mode,before,after)
            old_yaw=float(page.locator('#game').get_attribute('data-yaw'));page.locator('#rotate-right').click()
            page.wait_for_function("target => Math.abs(Number(document.querySelector('#game').dataset.yaw)-target)<.03",arg=old_yaw+math.pi/2,timeout=10000)
            new_yaw=float(page.locator('#game').get_attribute('data-yaw'));assert abs(new_yaw-old_yaw-math.pi/2)<.03,(old_yaw,new_yaw)
            if mode=='desktop':
                page.locator('#reset').click();page.wait_for_timeout(200)
                def move_until(keys,axis,target,direction):
                    # Frame-synchronous key events through the real input handler.
                    # No position/state injection; retain movement and Rapier collisions.
                    result=page.evaluate("""({keys,axis,target,direction}) => new Promise(resolve => {
                        const canvas=document.querySelector('#game'), name=axis===0?'x':'z';
                        const send=(key,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key,code:'Key'+key.toUpperCase(),bubbles:true,cancelable:true}));
                        const start=performance.now();let slow=false,finished=false;
                        const finish=ok=>{if(finished)return;finished=true;for(const key of keys)send(key,false);send('c',false);resolve({ok,x:Number(canvas.dataset.x),z:Number(canvas.dataset.z),target});};
                        const frame=()=>{if(finished)return;const remaining=direction*(target-Number(canvas.dataset[name]));
                            if(remaining<=0){finish(true);return;}
                            if(performance.now()-start>25000){finish(false);return;}
                            if(remaining<=1.1&&!slow){slow=true;send('c',true);}
                            requestAnimationFrame(frame);
                        };
                        for(const key of keys)send(key,true);frame();
                    })""",{'keys':keys,'axis':axis,'target':target,'direction':direction})
                    assert result['ok'],('navigation',result)
                    assert 0 <= direction*((result['x'] if axis==0 else result['z'])-target) < .25,('overshoot',result)
                move_until(['w','a'],0,-4.05,-1)
                move_until(['w','d'],1,-1.45,-1)
                assert 'เปิดประตู' in page.locator('#interact').inner_text(),pos()
                page.locator('#interact').click();page.wait_for_function("() => Number(document.querySelector('#game').dataset.doorProgress)>.99",timeout=10000);assert page.locator('#game').get_attribute('data-door')=='true'
                move_until(['w','d'],1,-3.1,-1)
                assert pos()[1]<-3
                print('door interaction and passage PASS')
                move_until(['w','a'],0,-5.1,-1)
                page.locator('#interact').click()
                assert 'Byte' in page.locator('#dialog-title').inner_text(),pos()
                page.locator('[data-command=accept]').click()
                for cmd in ['confirm','deliver','verify','collect','destination']:
                    page.locator('[data-command='+cmd+']').click()
                page.locator('[data-command=submit]').click()
                assert page.locator('#command-hint').inner_text()
                assert page.locator('#game').get_attribute('data-ai-phase')=='active'
                page.locator('[data-command=clear]').click()
                for cmd in ['destination','collect','verify','deliver','confirm']:
                    page.locator('[data-command='+cmd+']').click()
                page.locator('[data-command=submit]').click()
                page.wait_for_selector('#game[data-ai-phase=completed]',timeout=90000)
                assert page.locator('#xp').inner_text()=='10'
                page.locator('#interact').click()
                page.locator('[data-command=claim]').click()
                assert page.locator('#xp').inner_text()=='110'
                assert page.locator('#coins').inner_text()=='50'
                assert page.locator('#ai-skill').inner_text()=='30'
                assert page.locator('[data-command=claim]').count()==0
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000)
                assert page.locator('#xp').inner_text()=='110'
                assert page.locator('#game').get_attribute('data-ai-claimed')=='true'
                print('AI Lab quest wrong-order retry, robot delivery, reward and persistent save PASS')
                page.wait_for_timeout(300)
                def go_data():
                    move_until(['w','a'],0,-2.1,-1)
                    move_until(['w','d'],1,-4.6,-1)
                    move_until(['s','d'],0,-.9,1)
                    page.locator('#interact').click()
                    assert 'Nori' in page.locator('#dialog-title').inner_text(),pos()
                go_data()
                assert page.locator('[data-handoff-action=accept]').count()==0
                page.locator('[data-data-action=accept]').click()
                page.locator('[data-data-action=r1]').click()
                page.locator('[data-data-action=submit]').click()
                assert page.locator('#data-hint').inner_text()
                assert page.locator('#game').get_attribute('data-data-stage')=='0'
                page.locator('[data-data-action=r1]').click()
                for cmd in ['r3','r4','r5']:page.locator('[data-data-action='+cmd+']').click()
                page.locator('[data-data-action=submit]').click()
                assert page.locator('#game').get_attribute('data-data-stage')=='1'
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000);page.wait_for_timeout(300)
                assert page.locator('#game').get_attribute('data-data-stage')=='1'
                go_data()
                for cmd in ['duplicate','missing','negative']:page.locator('[data-data-action='+cmd+']').click()
                page.locator('[data-data-action=submit]').click()
                assert page.locator('#game').get_attribute('data-data-phase')=='completed'
                assert page.locator('#xp').inner_text()=='120'
                page.locator('[data-data-action=claim]').click()
                assert page.locator('#xp').inner_text()=='240'
                assert page.locator('#coins').inner_text()=='110'
                assert page.locator('#data-skill').inner_text()=='40'
                assert page.locator('#ai-skill').inner_text()=='30'
                assert page.locator('[data-data-action=claim]').count()==0
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000)
                assert page.locator('#xp').inner_text()=='240'
                assert page.locator('#game').get_attribute('data-data-claimed')=='true'
                print('Data Room multi-stage, retry, saved stage and unique rewards PASS')
                page.wait_for_timeout(300)
                go_data()
                page.locator('[data-handoff-action=accept]').click()
                page.locator('[data-handoff-action=pickup]').click()
                assert page.locator('#inventory-count').inner_text()=='1'
                assert page.locator('#game').get_attribute('data-handoff-target')=='meeting'
                assert page.locator('[data-handoff-action=pickup]').count()==0
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000);page.wait_for_timeout(300)
                assert page.locator('#inventory-count').inner_text()=='1'
                move_until(['w','a'],0,-2.1,-1)
                move_until(['w','d'],1,-2.0,-1)
                move_until(['s','d'],0,4.1,1)
                move_until(['w','d'],1,-3.3,-1) # approach through the opening, left of x=5.35 wall
                page.locator('#interact').click()
                assert 'Alex' in page.locator('#dialog-title').inner_text(),pos()
                assert page.locator('[data-meeting-action=accept]').count()==0
                page.locator('[data-handoff-action=deliver]').click()
                assert page.locator('#inventory-count').inner_text()=='0'
                assert page.locator('#game').get_attribute('data-handoff-phase')=='completed'
                assert page.locator('#xp').inner_text()=='250'
                page.locator('[data-handoff-action=claim]').click()
                assert page.locator('#xp').inner_text()=='330'
                assert page.locator('#coins').inner_text()=='145'
                assert page.locator('#communication-skill').inner_text()=='20'
                assert page.locator('[data-handoff-action=claim]').count()==0
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000)
                assert page.locator('#game').get_attribute('data-handoff-claimed')=='true'
                assert page.locator('#inventory-count').inner_text()=='0'
                assert page.locator('#xp').inner_text()=='330'
                print('Handoff unlock, report inventory, real walk, delivery, claim and reload PASS')
                assert page.locator('#level').inner_text()=='3'
                assert page.locator('#skill-points').inner_text()=='2'
                page.locator('#profile-button').click()
                assert page.locator('#profile-panel').is_visible()
                assert page.locator('[data-achievement=team-player]').get_attribute('data-earned')=='true'
                assert page.locator('[data-achievement=level-three]').get_attribute('data-earned')=='true'
                page.locator('[data-skill=ai-foundation]').click()
                assert page.locator('#skill-points').inner_text()=='1'
                page.locator('[data-skill=data-foundation]').click()
                assert page.locator('#skill-points').inner_text()=='0'
                assert not page.locator('[data-skill=communication-foundation]').is_enabled()
                assert not page.locator('[data-skill=ai-advanced]').is_enabled()
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000)
                assert page.locator('#skill-points').inner_text()=='0'
                assert page.locator('#game').get_attribute('data-unlocked-skills')=='["ai-foundation","data-foundation"]'
                print('Level, skill point allocation, achievement and save PASS')
                page.wait_for_timeout(300)
                move_until(['w','a'],0,-5.1,-1)
                page.locator('#interact').click()
                assert 'Pim' in page.locator('#dialog-title').inner_text(),pos()
                page.locator('[data-design-action=accept]').click()
                for i,block in enumerate(['details','summary','action','headline']):
                    page.locator('[data-design-action='+block+']').click()
                    page.locator('[data-design-action=slot-'+str(i)+']').click()
                page.locator('[data-design-action=submit]').click()
                assert page.locator('#game').get_attribute('data-design-stage')=='0'
                assert page.locator('#design-hint').inner_text()
                page.locator('[data-design-action=clear]').click()
                page.locator('[data-design-action=headline]').drag_to(page.locator('[data-design-action=slot-0]'))
                for i,block in enumerate(['summary','action','details'],1):
                    page.locator('[data-design-action='+block+']').click()
                    page.locator('[data-design-action=slot-'+str(i)+']').click()
                page.locator('[data-design-action=submit]').click()
                assert page.locator('#game').get_attribute('data-design-stage')=='1'
                page.locator('[data-design-action=pale]').click()
                page.locator('[data-design-action=submit]').click()
                assert page.locator('#game').get_attribute('data-design-phase')=='active'
                page.locator('[data-design-action=sand]').click()
                page.locator('[data-design-action=submit]').click()
                assert page.locator('#game').get_attribute('data-design-phase')=='completed'
                page.locator('[data-design-action=claim]').click()
                assert page.locator('#xp').inner_text()=='490'
                assert page.locator('#coins').inner_text()=='215'
                assert page.locator('#design-skill').inner_text()=='50'
                assert page.locator('[data-design-action=claim]').count()==0
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000)
                assert page.locator('#game').get_attribute('data-design-claimed')=='true'
                assert page.locator('#level').inner_text()=='4'
                page.locator('#profile-button').click()
                assert page.locator('[data-achievement=design-builder]').get_attribute('data-earned')=='true'
                page.locator('[data-skill=design-foundation]').click()
                assert page.locator('#skill-points').inner_text()=='0'
                page.locator('#close-dialog').click()
                print('Design Studio layout, drag/drop, contrast, rewards and skill unlock PASS')
                page.wait_for_timeout(300)
                def go_meeting():
                    move_until(['w','a'],0,-2.1,-1)
                    move_until(['w','d'],1,-2.0,-1)
                    move_until(['s','d'],0,4.1,1)
                    move_until(['w','d'],1,-3.3,-1) # approach through the opening, left of x=5.35 wall
                    page.locator('#interact').click()
                    assert 'Alex' in page.locator('#dialog-title').inner_text(),pos()
                go_meeting()
                page.locator('[data-meeting-action=accept]').click()
                page.locator('[data-meeting-action=guess]').click()
                assert page.locator('#game').get_attribute('data-meeting-stage')=='0'
                assert '0/100' in page.locator('#meeting-feedback').inner_text()
                page.locator('[data-meeting-action=agenda]').click()
                assert page.locator('#game').get_attribute('data-meeting-stage')=='1'
                assert '85/100' in page.locator('#meeting-feedback').inner_text()
                page.locator('[data-meeting-action=verify]').click()
                assert page.locator('#game').get_attribute('data-meeting-stage')=='2'
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000);page.wait_for_timeout(300)
                assert page.locator('#game').get_attribute('data-meeting-stage')=='2'
                go_meeting()
                page.locator('[data-meeting-action=written]').click()
                assert page.locator('#game').get_attribute('data-meeting-phase')=='completed'
                page.locator('[data-meeting-action=claim]').click()
                assert page.locator('#xp').inner_text()=='630'
                assert page.locator('#coins').inner_text()=='280'
                assert page.locator('#communication-skill').inner_text()=='50'
                assert page.locator('[data-meeting-action=claim]').count()==0
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000)
                assert page.locator('#game').get_attribute('data-meeting-claimed')=='true'
                assert page.locator('#xp').inner_text()=='630'
                page.locator('#profile-button').click()
                assert page.locator('[data-achievement=meeting-lead]').get_attribute('data-earned')=='true'
                page.locator('#close-dialog').click()
                print('Meeting prerequisite, multiple valid decisions, retry, saved stage and rewards PASS')
                page.wait_for_timeout(300)
                move_until(['s','d'],0,4.2,1)
                page.locator('#interact').click()
                assert 'Sol' in page.locator('#dialog-title').inner_text(),pos()
                assert page.locator('#shop-panel').is_visible()
                assert not page.locator('[data-shop-item=master-shirt]').is_enabled()
                page.locator('[data-shop-item=teal-shirt]').click()
                assert page.locator('#coins').inner_text()=='240'
                assert page.locator('[data-shop-item=teal-shirt]').get_attribute('data-owned')=='true'
                page.locator('[data-shop-item=teal-shirt]').click()
                assert page.locator('[data-shop-item=teal-shirt]').get_attribute('data-equipped')=='true'
                assert page.locator('#coins').inner_text()=='240'
                page.locator('[data-shop-item=blue-pack]').click()
                page.locator('[data-shop-item=blue-pack]').click()
                assert page.locator('#coins').inner_text()=='185'
                assert page.locator('#cosmetic-count').inner_text()=='2'
                page.locator('#close-dialog').click()
                page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000)
                assert page.locator('#coins').inner_text()=='185'
                assert page.locator('#game').get_attribute('data-shop-equipped')=='{"shirt":"teal-shirt","pack":"blue-pack","badge":null}'
                assert page.locator('#game').get_attribute('data-coins-spent')=='95'
                print('Reward shop purchase, equip, wallet and save PASS')
                page.locator('#profile-button').click()
                page.locator('#profile-courses').click()
                assert page.locator('#courses-panel').is_visible()
                assert not page.locator('#profile-panel').is_visible()
                assert page.locator('.course-card').count()==0
                catalog='course_title,course_url,url_status,publication_status,platform,recommendation_ready,level,topic,subtopic,category\n'+'AI Demo,https://futureskill.co/course/detail/100001,standard_detail,Published,B2C,yes,Beginner,AI & Automation,,Technology\n'+'Data Demo,https://futureskill.co/course/detail/100002,standard_detail,Published,B2C,yes,Intermediate,Data,,Technology\n'+'Hidden Demo,https://futureskill.co/course/detail/100003,standard_detail,Published,B2C,no,Beginner,AI,,Technology'
                page.locator('#course-file').set_input_files({'name':'fixture.csv','mimeType':'text/csv','buffer':catalog.encode('utf-8')})
                page.wait_for_function("() => document.querySelectorAll('.course-card').length===1")
                assert page.locator('.course-card a').inner_text()=='AI Demo'
                assert page.locator('.course-card a').get_attribute('href')=='https://futureskill.co/course/detail/100001'
                page.locator('[data-course-track=data]').click()
                assert page.locator('.course-card a').inner_text()=='Data Demo'
                assert page.locator('#xp').inner_text()=='640'
                assert page.locator('#coins').inner_text()=='185'
                page.locator('#clear-courses').click()
                assert page.locator('.course-card').count()==0
                page.locator('#close-dialog').click()
                print('Local catalog import, recommendation, safe link and clear PASS')
            page.locator('#reset').click();page.wait_for_timeout(150);assert page.locator('#xp').inner_text()=='0';assert page.locator('#progress').inner_text()=='0 / 6';assert page.locator('#inventory-count').inner_text()=='0';assert page.locator('#game').get_attribute('data-handoff-claimed')=='false';assert page.locator('#game').get_attribute('data-meeting-claimed')=='false';assert page.locator('#level').inner_text()=='1';assert page.locator('#skill-points').inner_text()=='0';assert page.locator('#game').get_attribute('data-unlocked-skills')=='[]';assert page.locator('#coins').inner_text()=='0';assert page.locator('#cosmetic-count').inner_text()=='0';assert not errors,errors
            page.wait_for_function("() => Number(document.querySelector('#game').dataset.instances)>0",timeout=10000)
            assert int(page.locator('#game').get_attribute('data-instances'))<2048
            page.locator('#auto-render').check()
            page.reload();page.wait_for_selector('#game[data-ready=true]',timeout=30000)
            assert page.locator('#auto-render').is_checked()
            page.locator('#auto-render').uncheck()
            assert page.locator('#game').get_attribute('data-quality')=='medium'
            if mode=='touch':
                page.set_viewport_size({'width':540,'height':900})
                page.wait_for_timeout(500)
                assert page.locator('#slow').is_visible()
                for selector in ['.stats','#quest','#map-panel','#stick','.controls']:
                    b=page.locator(selector).bounding_box()
                    assert b and b['x']>=-1 and b['y']>=-1 and b['x']+b['width']<=541 and b['y']+b['height']<=901,(selector,b)
                old=float(page.locator('#game').get_attribute('data-zoom'))
                client=page.context.new_cdp_session(page)
                client.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':220,'y':540,'id':1},{'x':320,'y':540,'id':2}]})
                client.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':190,'y':540,'id':1},{'x':350,'y':540,'id':2}]})
                client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
                page.wait_for_function("old => Number(document.querySelector('#game').dataset.zoom)<old-.5",arg=old,timeout=10000)
                page.screenshot(path=str(root/'screenshot-portrait.png'))
                page.set_viewport_size({'width':900,'height':600})
                print('Portrait layout, touch pinch and responsive controls PASS')
            assert not errors,errors
            # Capture actual game rendering, not concept art.
            page.wait_for_timeout(600);page.screenshot(path=str(root/('screenshot-'+mode+'.png')))
            print(f'{mode} ({page.locator("#game").get_attribute("data-renderer")}): ready, interaction, XP deduplication, movement, reset, no JS errors PASS')
        except Exception:
            print('Browser diagnostics:',mode,'errors:',errors,'game:',page.locator('#game').evaluate('(e) => ({...e.dataset})'))
            page.screenshot(path=str(root/('failure-'+mode+'.png')))
            raise
        page.close()
    browser.close()
