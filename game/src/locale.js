/* Bilingual interface; the source language is retained per text node so toggling
   never destroys dynamic numbers, port names or control bindings. */
(() => {
  const C=window.CW;
  C.lang='en';
  const dictionary={
    'CINDERWAKE':'烬潮','THE ENDLESS REACH':'无尽海域','THE RED LEDGER':'赤红账册',
    'THE GILT JACKAL':'鎏金胡狼号','THE ENDLESS BLOCKADE':'无尽封锁线',
    'CHART':'海图','LOOKOUT':'瞭望','PAUSE':'暂停','SOUND OFF':'声音：关','SOUND ON':'声音：开',
    'HULL':'船体','CANVAS':'帆况','KNOTS':'节','FULL CANVAS':'满帆','REEFED SAILS':'缩帆','SAILS FURLED':'收帆',
    'HEADING':'航向','WAYPOINT':'航点','CREW & CARGO':'船员与货舱','Rigging':'帆索','Guns':'炮组','Pumps':'水泵',
    'Ship timber':'船用木材','Clove & saffron':'丁香与藏红花','Silk bolts':'丝绸','Salvaged iron':'打捞铁料',
    'FIRST WATCH · OFFICER SABLE':'首更值守 · 塞布尔副官','Follow your plotted course':'沿海图航线前进',
    'Following your plotted course':'正在沿航线自动航行','Salvage. Refit. Fight again.':'打捞、整备、再战。',
    'Recover the floating salvage':'回收漂浮的战利品','Find green repair supplies':'寻找绿色维修补给',
    'PORT':'左舷','STARBOARD':'右舷','READY':'就绪','1 ROUND':'1 实心弹','2 CHAIN':'2 链弹','3 GRAPE':'3 霰弹',
    'CINDER REACHES':'烬潮群岛','Helm':'操舵','Sails':'控帆','Mouse':'鼠标','Aim & fire':'瞄准并开炮','Dock':'靠港',
    'Captain’s guide':'船长指南','AN ENDLESS PRIVATEER VOYAGE':'无尽私掠航程','The Endless Reach':'无尽海域',
    'Break the blockade. Recover the salvage.':'突破封锁，回收战利品。',
    'Every two fallen captains draw a stronger wave.':'每击败两名敌方船长，更强的下一波敌舰就会到来。',
    'SAIL':'航行','FIGHT':'海战','TRADE':'贸易','Read the wind. Plot your course.':'读风向，定航线。',
    'Turn broadside. Choose your shot.':'转向开舷，选择炮弹。','Salvage weapons. Raise your shields.':'拾取武器，升起护盾。',
    'TAKE THE HELM':'掌舵起航','Entirely offline. Headphones recommended.':'完全离线可玩，建议佩戴耳机。',
    'W/S sails · A/D helm · Q/E broadsides · F port · M chart':'W/S 控帆 · A/D 操舵 · Q/E 舷炮 · F 靠港 · M 海图',
    'ARMAMENT':'舰载武器','HULL ARMOR':'船体装甲','AEGIS SHIELD':'庇护光盾',
    'Long culverin':'长管加农炮','Heavy carronade':'重型卡隆炮','Repeating cannon':'连发舰炮',
    'HARBOR OFFICE':'港务处','WHARF MARKET':'码头市场','CAPTAIN’S LEDGER':'船长日志','CARGO':'货物','BUY':'买入','SELL':'卖出',
    'ABOARD':'在船','TRADE 1 T':'交易 1 吨','PORT SERVICES':'港口服务','Seal secured':'印信已夺取','Raid customs':'突袭海关',
    'Repair & resupply':'维修与补给','Sell entire hold':'出售全部货物','Local market rate':'按本港市价','Hire a hand':'招募船员',
    'Cast off':'离港','Return to the helm':'返回掌舵','Clear the Red Ledger':'清除赤红账册','Claim your freedom':'赢得自由',
    'Harbor time is paused. Prices differ between ports. Carrying cargo slows your ship.':'靠港时暂停海上时间。各港价格不同，货物越重航速越慢。',
    'A free harbor under a stolen Crown flag.':'悬挂缴获王室旗帜的自由港。','Timber is cheap; the customs house is not.':'木材便宜，海关却不好对付。',
    'Spice boats shelter beneath the old watchtower.':'香料商船停泊在旧瞭望塔下。','The silk exchange buys iron at a premium.':'丝绸交易所高价收购铁料。',
    'A quiet anchorage on the southern passage.':'南方航道上的安静锚地。','THE CINDER REACHES':'烬潮群岛','Captain’s chart':'船长海图',
    'Choose a harbor to plot a course. A/D returns the helm to you.':'选择港口绘制航线，按 A/D 随时接回操舵。','CLOSE':'关闭',
    'WARRANT SEALS':'海关印信','SEAL TAKEN':'已夺取印信','CUSTOMS HOUSE':'海关',
    'Raid different ports or defeat enemy captains. Bring three seals back to Ashfall Cay before the warrant expires.':'击败两艘敌舰后会刷新下一波。海图上的绿、金、蓝、紫色标记分别是维修、武器、光盾与装甲。',
    'THE ENDLESS REACH · VOYAGE COMPLETE':'无尽海域 · 本次航程结束','The sea keeps her own.':'大海收走了她的猎物。',
    'Read the wind. Recover the salvage. Return stronger.':'读懂风向，回收补给，以更强的姿态归来。','SAIL AGAIN':'再次起航',
    'ALL HANDS STAND EASY':'全体船员稍息','At anchor':'已抛锚','Your voyage is paused.':'航程已暂停。','RESUME VOYAGE':'继续航行',
    'CAPTAIN’S GUIDE':'船长指南','Captain’s standing orders':'船长常备命令','RETURN TO HELM':'返回掌舵','UNDER SAIL':'扬帆航行',
    'GUNNERY':'舰炮作战','KEEP YOUR CREW':'船员调配','THE CHART':'海图','SPACE':'空格',
    'STARBOARD BROADSIDE':'右舷齐射','PORT BROADSIDE':'左舷齐射','SHOT FOUND HER':'命中敌舰','BLOCKADE BROKEN':'封锁已突破',
    'STRONGER ENEMIES · HIGHER-TIER SALVAGE':'更强敌舰 · 更高阶战利品','NEXT WAVE IN 6 SECONDS · RECOVER THE SALVAGE':'6 秒后下一波 · 回收漂浮战利品',
    'The hold is full. Sell cargo first.':'货舱已满，请先出售货物。','Not enough crowns.':'金币不足。',
    'Assign at least two hands to guns before raiding.':'突袭前请至少安排两名炮手。','Repairs cost 14 crowns.':'维修需要 14 金币。',
    'Hull repaired, canvas patched, powder resupplied.':'船体已修复，帆布已修补，弹药已补充。','A new hand signed aboard.':'一名新船员已登船。',
    'Hiring needs 12 crowns and room in a crew of twelve.':'招募需要 12 金币，船员上限为 12 人。',
    'Sail within 75 m of a harbor shore to dock.':'航行至港岸 75 米内，按 F 靠港。','Guns are still reloading.':'舰炮仍在装填。',
    'Out of powder. Resupply at a port.':'弹药耗尽，请靠港或拾取弹药箱。','Assign hands to the guns.':'请为舰炮分配炮手。',
    'Shield absorbed the incoming broadside.':'光盾吸收了来袭炮击。','Hull struck. Sail through green repair supplies to recover.':'船体中弹！驶过绿色维修箱恢复耐久。',
    'Shoal ahead! Ease the sails or dock with F.':'前方浅滩！请减帆，或按 F 靠港。','Uncharted reefs. Turning back toward the reaches.':'前方未探明暗礁，正在驶回群岛。',
    'Lower-tier weapon salvaged. +8 crowns and +5 powder.':'较低阶武器已拆解：+8 金币、+5 弹药。',
    'Endless voyage underway. Defeat two captains to draw the next wave.':'无尽航程开始。每击败两名敌方船长将刷新下一波。',
    'Endless voyage underway. Green repairs, gold weapons, blue shields. Sail through to collect.':'无尽航程开始。绿色维修、金色武器、蓝色光盾，驶近即可拾取。',
    'Lookout: hull and waterline view':'瞭望视角：船体与水线','Quarterdeck: sailing view':'后甲板视角：航行',
    'RMB drag':'按住右键拖动','Camera':'旋转视角','LMB':'左键','Lock target':'锁定目标','Fire':'开炮','Reset camera':'恢复视角',
    'RMB drag: camera · LMB: aim ahead · Space: fire':'按住右键拖动：旋转视角 · 左键：预判落点 · 空格：齐射',
    'Aim point':'设置落点',
    'Left click the sea to set a cannon landing point.':'左键点击海面，设置炮弹预判落点。',
    'SPLASH · MISSED':'炮弹落水 · 未命中','LEAD THE MOVING TARGET':'请瞄准敌舰前方，预判其航线',
    'W/S sails · A/D helm · F port · M chart':'W/S 控帆 · A/D 操舵 · F 靠港 · M 海图',
    'Left click an enemy ship to lock a target.':'左键点击敌舰，锁定目标。',
    'Defeat two captains to start the next wave. Green marks repair supplies; gold marks weapons; blue marks shields; purple marks armor.':'每击败两艘敌舰就会刷新下一波。绿色标记是维修补给，金色是武器，蓝色是光盾，紫色是装甲。',
    'PORT SERVICES':'港口服务',
    'Target out of range. Close the distance.':'目标超出射程，请先靠近。',
    'Turn your broadside toward the locked target.':'请转动船身，将舷炮对准锁定目标。',
    'FULL SAIL BURST':'全帆冲刺','SHIFT + W · BURST READY':'Shift + W · 冲刺就绪',
    'Full sail burst: 45 knots for 2 seconds.':'全帆冲刺：45 节，持续 2 秒。',
    'Shoal ahead. Sliding clear of the shore; W to sail away, F to dock.':'正在沿岸脱浅。按 W 驶离浅滩，或按 F 靠港。',
    'HOME & RECORDS':'首页与档案',
    'Charted reach boundary. The glowing ring expands with your level and wave.':'已到海域边界。发光范围圈会随等级与波次逐渐扩大。',
    'N':'北'
  };
  const portNames={'Ashfall Cay':'灰烬湾','Cinder Gate':'烬潮关','Widow’s Ward':'寡妇守望','Glasswater':'琉璃港','Amberhaven':'琥珀锚地'};
  const enemyNames={'RED WREN':'赤鹪号','GREY CORMORANT':'灰鸬鹚号','IRON KESTREL':'铁隼号','ADMIRAL VOSS':'沃斯上将号','BLACK PETREL':'黑海燕号','ASHEN MARLIN':'灰烬枪鱼号'};
  C.localPort=name=>C.lang==='zh'?(portNames[name]||name):name;
  C.localEnemy=name=>C.lang==='zh'?(enemyNames[name]||name):name;
  C.pickupName=item=>{
    const en={repair:'REPAIR SUPPLIES',weapon:(C.weaponTypes[item.weaponKind]?.name||'WEAPON').toUpperCase(),shield:'AEGIS SHIELD',armor:'HULL ARMOR',powder:'POWDER'};
    const zh={repair:'维修补给',weapon:dictionary[C.weaponTypes[item.weaponKind]?.name]||'武器',shield:'庇护光盾',armor:'船体装甲',powder:'弹药补给'};
    return `${C.lang==='zh'?zh[item.kind]:en[item.kind]} · ${C.lang==='zh'?'等级':'Mk'} ${item.level}`;
  };
  const replacements=[
    [/Wave (\d+) · (\d+)\/2 captains/g,'第 $1 波 · 已击败 $2/2 艘'],
    [/\+(\d+)% helm response/g,'操舵响应 +$1%'],[/−(\d+)% HANDLING/g,'操控 −$1%'],
    [/(\d+) guns per side/g,'每舷 $1 门炮'],[/(\d+) volley power/g,'齐射火力 $1'],
    [/LEVEL (\d+) \/ 36/g,'船体等级 $1 / 36'],[/(\d+) SCORE/g,'$1 得分'],[/(\d+) CROWNS EARNED/g,'获得 $1 金币'],
    [/BURST ACTIVE · ([\d.]+)s/g,'冲刺持续 · $1 秒'],[/BURST COOLDOWN · (\d+)s/g,'冲刺冷却 · $1 秒'],
    [/Target locked: (.+)\. Space fires one cannon shot\./g,'已锁定：$1。按空格开一炮。'],
    [/Aim set at (.+)\. Lead the target; Space fires one shot\./g,'已瞄准 $1 当前的位置。请预判航向，按空格打一炮。'],
    [/Wave (\d+) · (\d+) ships defeated · (\d+) crowns/g,'第 $1 波 · 击沉 $2 艘 · $3 金币'],
    [/Wave (\d+) · (\d+) ships defeated\. Sail through glowing supplies to collect\./g,'第 $1 波 · 已击败 $2 艘。驶近发光补给即可拾取。'],
    [/WAVE (\d+) · NEW SAILS/g,'第 $1 波 · 发现新敌舰'],
    [/Next wave in (\d+)s\. Green repairs · blue shields · gold weapons\./g,'下一波将在 $1 秒后到来。绿：维修 · 蓝：光盾 · 金：武器。'],
    [/Wave (\d+) approaching\. Repair and upgrade before you engage\./g,'第 $1 波正在接近。交战前请维修并升级装备。'],
    [/Repair supplies recovered\. Hull \+(\d+)\./g,'拾取维修补给：船体 +$1。'],
    [/Powder recovered\. \+(\d+) shots\./g,'拾取弹药：+$1 发。'],
    [/Aegis shield Mk (\d+) recovered\. (\d+) protection\./g,'拾取 $1 级庇护光盾：$2 护盾值。'],
    [/Hull armor Mk (\d+) fitted\. (\d+)% damage reduction\./g,'装备 $1 级船体装甲：减伤 $2%。'],
    [/fitted\. \+8 powder\./g,'已装备，另获 8 发弹药。'],
    [/struck her colors\. Salvage is afloat at her last position\./g,'降下战旗。战利品漂浮在敌舰沉没处。'],
    [/(\d+) CANNONS/g,'$1 门炮'],[/(\d+) SHELLS LAUNCHED/g,'$1 发炮弹已发射'],[/HAND[S]? ON GUNS/g,'名炮手'],[/ROUND SHOT/g,'实心弹'],[/CHAIN SHOT/g,'链弹'],[/GRAPE SHOT/g,'霰弹'],[/RELOAD/g,'装填'],
    [/(\d+) HANDS/g,'$1 名船员'],[/(\d+) \/ (\d+) T HOLD/g,'$1 / $2 吨货舱'],[/−(\d+)% SPEED/g,'航速 −$1%'],
    [/\+(\d+\.\d+) kn sail drive/g,'帆力 +$1 节'],[/(\d+\.\d+)s reload · (\d+) power/g,'装填 $1 秒 · 火力 $2'],
    [/\+(\d+\.\d+) hull\/s/g,'每秒修复 +$1'],[/(\d+)% damage reduction/g,'减伤 $1%'],
    [/(\d+) power · (\d+) m range/g,'火力 $1 · 射程 $2 米'],[/ARMAMENT/g,'舰载武器'],[/HULL ARMOR/g,'船体装甲'],[/AEGIS SHIELD/g,'庇护光盾'],
    [/(\d+) crowns/g,'$1 金币'],[/(\d+) powder/g,'$1 弹药'],[/Mk (\d+)/g,'等级 $1'],[/Armor/g,'装甲'],
    [/◈ FOLLOWING CHART · AUTOPILOT/g,'◈ 沿海图航行 · 自动操舵'],[/◈ CLOSE HAULED · WIND 16 KN/g,'◈ 迎风航行 · 风速 16 节'],[/◈ REACHING · WIND 16 KN/g,'◈ 横风航行 · 风速 16 节'],
    [/◇ CONTACT/g,'◇ 敌情'],[/◇ THE REACHES ARE CLEAR/g,'◇ 本海域暂时安全'],[/Best wave (\d+)/g,'最高波次 $1'],[/Voyage time/g,'航行时间'],
    [/Make port at /g,'驶入港口：'],[/Press F to trade, repair and raid the customs house\./g,'按 F 交易、维修或突袭海关。'],
    [/Sail through floating crates to repair\. A harbor can refit for 14 crowns\./g,'驶过漂浮维修箱恢复耐久，也可花费 14 金币靠港整备。'],
    [/Course plotted for (.+)\. A\/D takes the helm\./g,'已设置前往 $1 的航线，按 A/D 手动接管。'],
    [/Approaching (.+)\. Press F to make port\./g,'正在接近 $1，按 F 靠港。'],
    [/Made port at (.+)\./g,'已停靠 $1。'],[/Secured the warrant seal at (.+)\. \+18 crowns\./g,'已夺取 $1 的海关印信，获得 18 金币。'],
    [/Sold the hold for (\d+) crowns\./g,'已出售全部货物，获得 $1 金币。'],
    [/Loaded 1 t of (.+) for (\d+) crowns\./g,'花费 $2 金币装载了 1 吨 $1。'],[/Sold 1 t of (.+) for (\d+) crowns\./g,'出售了 1 吨 $1，获得 $2 金币。'],
    [/GOLD · YOUR COURSE    RED · HOSTILE SAIL    GREEN · SEAL TAKEN/g,'金：航线  红：敌舰  绿：已夺取印信']
  ];
  C.translate=value=>{
    if(C.lang!=='zh')return value;
    const trimmed=value.trim(),space=value.match(/^\s*/)[0],tail=value.match(/\s*$/)[0];
    if(dictionary[trimmed])return space+dictionary[trimmed]+tail;
    let result=value;
    for(const [pattern,replacement] of replacements)result=result.replace(pattern,replacement);
    for(const [en,zh] of Object.entries({...portNames,...enemyNames,'Long culverin':'长管加农炮','Heavy carronade':'重型卡隆炮','Repeating cannon':'连发舰炮','Ship timber':'船用木材','Clove & saffron':'丁香与藏红花','Silk bolts':'丝绸','Salvaged iron':'打捞铁料'})){
      result=result.split(en).join(zh).split(en.toLowerCase()).join(zh).split(en.toUpperCase()).join(zh);
    }
    return result;
  };
  C.helpMarkup=()=>{
    const zh=C.lang==='zh';
    const title=zh?'船长常备命令':'Captain’s standing orders';
    const sections=zh?[
      ['掌舵与镜头','按住 W 前进，3 秒从 0 加到 30 节。S 逐渐减速至停船，A/D 操舵，可与 W 同时按。Shift+W 冲刺至 45 节，持续 2 秒后冷却 30 秒。按住右键拖动旋转视角，滚轮调整距离，R 恢复跟船，V 切换贴水视角。'],
      ['预判与开炮','左键点击海面设置落点，出现虚线曲线弹道；按一次空格打一炮。点击敌舰会瞄准它当前的位置，而不是自动跟踪。请瞄准移动敌舰的前方。'],
      ['弹道与闪避','炮弹发射后沿固定曲线飞行，到达落点时才判定是否碰到船体。敌舰顶部有真实血条。敌方开炮前会显示红色预警弹道和落点；改变航向或航速可以躲开。左右舷独立装填。'],
      ['无尽战斗','每击败两艘敌舰，6 秒后随机刷新两艘更强的敌舰。战斗没有七分钟限制；船体耐久归零才结束。最高波次会保存在本机。'],
      ['拾取补给','航行到漂浮补给 23 米内自动拾取。绿色修复船体和帆；橙色补弹；金色升级武器；蓝色补满光盾；紫色强化装甲。沉船会掉落补给，海上也会定时随机刷新。'],
      ['武器与防御','长管炮射程远，卡隆炮伤害高，连发炮装填快。波次越高，掉落等级越高。光盾优先承伤，装甲降低伤害；低阶武器会自动拆解，不覆盖更高阶武器。'],
      ['炮弹与船员','1 实心弹打击船体，2 链弹破坏帆布，3 霰弹削减船员。右上角 +/− 调配船员：帆索提升航速，炮组加快装填，水泵持续修船。'],
      ['港口与海图','按 M 查看海图，选择港口自动航行，A/D 随时接管。靠近港岸按 F 交易、修船补弹或招募船员。港口和菜单暂停海上时间。']
    ]:[
      ['Helm & camera','Hold W: 0 to 30 knots in 3 seconds. S slows gradually to a stop. A/D steers, including while W is held. Shift+W bursts to 45 knots for 2 seconds, followed by a 30-second cooldown. Hold RMB and drag to orbit, scroll to zoom, R to restore following, V for the waterline lookout.'],
      ['Lead & fire','Left click the sea to place a landing point and preview a dashed curved trajectory. Space fires one cannon shot. Clicking a ship aims at its current position without tracking it. Aim ahead of moving enemies.'],
      ['Trajectories & evasion','A fired cannonball follows a fixed curve; a hit is checked against the hull only when it lands. Every enemy has a live health bar. Enemy shots reveal red trajectories and landing markers: change heading or speed to evade. Both sides reload independently.'],
      ['Endless combat','Defeat two ships. After six seconds two stronger enemies arrive at randomized sea positions. There is no seven-minute limit: the voyage ends only when hull reaches zero. Your best wave is stored locally.'],
      ['Floating salvage','Sail within 23 m to collect. Green repairs hull and canvas; orange replenishes powder; gold upgrades weapons; blue fills shields; purple upgrades armor. Sunk ships drop supplies, and new supplies also spawn over time.'],
      ['Weapons & protection','Culverins reach farther, carronades hit harder, repeaters reload faster. Higher waves drop higher tiers. Shields absorb first; armor reduces damage. Lower-tier weapons become salvage and never overwrite a higher-tier weapon.'],
      ['Ammunition & hands','1 Round attacks hull, 2 Chain tears sails, 3 Grape reduces crew. The +/− buttons assign hands: rigging adds speed, gunners improve reload, pumps repair at sea.'],
      ['Harbors & chart','M opens the chart. Select a port to sail there automatically; A/D takes over. F docks near a harbor to trade, repair, resupply or hire hands. Ports and menus pause sea time.']
    ];
    return `<div class="topline"><h1>${title}</h1><button data-close>${zh?'返回掌舵':'RETURN TO HELM'}</button></div><div class="helpGrid">${sections.map(([heading,body])=>`<div><h3>${heading}</h3><p>${body}</p></div>`).join('')}</div>`;
  };
  C.markup=source=>{
    if(C.lang!=='zh')return source;
    const template=document.createElement('template');template.innerHTML=source;
    const walker=document.createTreeWalker(template.content,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode()))if(node.textContent.trim())node.textContent=C.translate(node.textContent);
    return template.innerHTML;
  };
  const known=new WeakMap();
  C.localize=()=>{
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      if(!node.textContent.trim()||['SCRIPT','STYLE','CANVAS'].includes(node.parentElement?.tagName))continue;
      if(node.parentElement?.closest('#languageButton'))continue;
      const previous=known.get(node);
      const source=previous&&node.textContent===previous.translated?previous.source:node.textContent;
      const translated=C.translate(source);
      known.set(node,{source,translated});
      if(node.textContent!==translated)node.textContent=translated;
    }
    document.documentElement.lang=C.lang==='zh'?'zh-CN':'en';
    document.getElementById('languageButton').textContent=C.lang==='zh'?'ENGLISH':'中文';
  };
  document.getElementById('languageButton').onclick=()=>{
    C.lang=C.lang==='en'?'zh':'en';
    C.localize();C.emit('language');
  };
  C.localize();C.emit('language');
})();
