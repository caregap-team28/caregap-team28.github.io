// 衛教卡：只放打開原頁讀過、找得到出處的句子。全部待護理師審核。
// 一張卡 = [怎麼做, 何時要注意, 找誰幫忙, 來源]；每句是 [中文, English]，沒有出處就填 0（不顯示）
const SRC = {
  s1: ['衛福部 安心交接計畫', 'MOHW caregiver handover program', '2026-09', 'https://www.mohw.gov.tw/cp-16-88080-1.html'],
  s2: ['勞動部 台灣勞工季刊 88 期', 'Ministry of Labor quarterly No.88', '2026', 'https://www.mol.gov.tw/media/vlmhznl1/台灣勞工季刊88期冬季號-活用法規-01-性別平等工作法-新制2027年1月1日將上路-台灣人口對策新戰略家庭支持篇-大躍進-龔美瑄.pdf?mediaDL=true'],
  s3: ['勞動部 家庭照顧假新聞', 'Ministry of Labor on family care leave', '2026-05', 'https://www.mol.gov.tw/1607/1632/1633/90450/'],
  s4: ['衛福部 腦中風自我監控', 'MOHW stroke warning signs', '2023-06', 'https://mohw.gov.tw/cp-16-74897-1.html'],
  s5: ['臺大醫院 吞嚥困難衛教', 'NTU Hospital, swallowing difficulty', '2025-11', 'https://epaper.ntuh.gov.tw/health/202511/PDF/吞嚥困難的對策-讓吃飯不再是難事.pdf'],
  s6: ['北醫附醫 預防壓傷', 'TMU Hospital, pressure injury', '2025-12', 'https://www.tmuh.org.tw/UploadFile/HE/M582.pdf'],
  s7: ['臺北榮總 燒燙傷居家照護', 'Taipei VGH, burn home care', '2022-08', 'https://wd.vghtpe.gov.tw/ps/files/1110831_%E7%87%92%E5%82%B7%E7%97%85%E4%BA%BA%E5%B1%85%E5%AE%B6%E8%87%AA%E6%88%91%E7%85%A7%E8%AD%B7%E9%A0%88%E7%9F%A5.pdf'],
  s22: ['北醫附醫 心衰竭衛教單', 'TMU Hospital, heart failure', '2025-12', 'https://www.tmuh.org.tw/UploadFile/HE/M036.pdf'],
  s8: ['長庚醫訊 心臟衰竭居家照護', 'Chang Gung, heart failure home care', '41(5)', 'https://www.cgmh.org.tw/cgmn/cgmn_file/2004013.pdf'],
  s9: ['北醫附醫 預防跌倒（住院版）', 'TMU Hospital, fall prevention (inpatient)', '2025-12', 'https://www.tmuh.org.tw/UploadFile/HE/M584.pdf'],
  s10: ['衛福部 老人居家防跌', 'MOHW home fall prevention', '2023-07', 'https://mohw.gov.tw/cp-16-51615-1.html'],
  s11: ['北醫附醫 意識混亂', 'TMU Hospital, confusion (delirium)', '2022-12', 'https://www.tmuh.org.tw/UploadFile/HE/M127.pdf'],
  s12: ['亞大附醫 壓瘡預防', 'Asia University Hospital, pressure sores', '—', 'https://www.auh.org.tw/NewsInfo/HealthEducationInfo?docid=350'],
  s13: ['長照專區 交通接送', 'Long-term care site, transport', '2025-10', 'https://1966.gov.tw/LTC/cp-6452-69937-207.html'],
  s14: ['北醫附醫 髖關節置換術後', 'TMU Hospital, after hip replacement', '2016-12', 'https://www.tmuh.org.tw/UploadFile/files/136%E5%85%A8%E9%AB%96%E9%97%9C%E7%AF%80%E7%BD%AE%E6%8F%9B%E8%A1%93%E5%BE%8C%E5%BE%A9%E5%81%A5.pdf'],
  s15: ['衛福部 輔具與無障礙給付流程', 'MOHW assistive device subsidy process', '—', 'https://mohw.gov.tw/dl-77988-5ceace05-45cb-4ca7-ab4f-0b6563d9a51a.html'],
  s16: ['長照專區 申請長照服務', 'Long-term care site, how to apply', '—', 'https://1966.gov.tw/LTC/cp-6533-70777-207.html'],
  s17: ['衛福部 諮詢服務專線', 'MOHW hotlines', '2026-12', 'https://www.mohw.gov.tw/cht/np-23-1.html'],
  s18: ['保險法第 34 條', 'Insurance Act art. 34', '—', 'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=G0390002&flno=34'],
  s19: ['北醫附醫 被動關節活動', 'TMU Hospital, passive joint exercise', '2021-09', 'https://www.tmuh.org.tw/UploadFile/HE/M066.pdf'],
  s20: ['衛福部 藥事照護網', 'MOHW pharmacist care network', '2019-09', 'https://mohw.gov.tw/cp-16-49325-1.html'],
  s21: ['北醫附醫 如何協助上下床', 'TMU Hospital, helping in and out of bed', '2025-12', 'https://www.tmuh.org.tw/UploadFile/HE/M118.pdf']
};
const STROKE = ['嘴歪、手沒力、話說不清：打 119', 'Drooping mouth, weak arm, slurred speech: call 119'];
const PT = ['物理治療師', 'Physical therapist'];
const HR = ['公司人資', 'Your HR office'];
const L1966 = ['打 1966（平日上班時間）', 'Call 1966 (weekday office hours)'];
const LINE = ['照顧者專線 0800-507-272（平日 9–18）', 'Caregiver line 0800-507-272 (weekdays 9–18)'];
const L1957 = ['1957（每天 8–22 時）', '1957 (daily 8am–10pm)'];
const CARDS = {
  '喝湯嗆到了': [['坐直、下巴微收，小口慢吃', 'Sit upright, chin slightly down, small slow bites'], ['常嗆、聲音變啞、變瘦：看醫生', 'Frequent choking, hoarseness, weight loss: see a doctor'], ['語言治療師評估吞嚥', 'A speech therapist can check swallowing'], ['s5']],
  '每週要去醫院練身體': [['長照有就醫、復健接送可問', 'Long-term care offers rides to clinic and rehab'], STROKE, L1966, ['s13', 's4', 's17']],
  '阿嬤半夜自己上廁所': [['睡前先如廁，便盆椅靠床固定', 'Toilet before bed; fix a commode chair by the bed'], 0, ['問護理師', 'Ask the nurse'], ['s9']],
  '阿嬤怕痛，不想走': [['動了會痛，告訴物理治療師', 'If moving hurts, tell the physical therapist'], ['換人工關節者：不蹲、不翹腳', 'After hip replacement: no squatting, no leg crossing'], PT, ['s14']],
  '鄰居送來一鍋滷肉': [['少吃醃燻加工品和醬料', 'Cut down on cured, processed food and sauces'], ['嚴重喘、胸痛、暈倒：打 119', 'Severe breathlessness, chest pain, fainting: call 119'], ['喝水量照醫師指示', 'Follow the doctor on how much to drink'], ['s8']],
  '三天重了 2 公斤': [['起床小便後量體重、記下來；水和鹽照醫囑限制', 'Weigh after the first morning pee; limit fluids and salt as your doctor says'], ['一天重 1 公斤或一週重 2 公斤要回醫院；嚴重喘打 119', '1 kg up in a day or 2 kg in a week: go back to hospital. Severe breathlessness: 119'], ['門診醫師', 'Your clinic doctor'], ['s22']],
  '阿嬤只吃兩口飯': [['食物切小塊、煮軟', 'Cut food small and cook it soft'], ['吃飯變久、變瘦：找專業評估', 'Slower meals or weight loss: get it checked'], ['語言治療師', 'Speech therapist'], ['s5']],
  '半夜認不出人': [['開燈、放熟悉物品，別爭辯', 'Turn on a light, keep familiar things near, do not argue'], ['突然混亂是急性狀況，要請醫護評估', 'Sudden confusion is acute: have it assessed'], ['醫師、護理師', 'Doctor or nurse'], ['s11', 's9']],
  '屁股皮膚紅紅的': [['至少每 2 小時翻身，抬起不拖', 'Turn at least every 2 hours; lift, do not drag'], ['發紅的皮膚不要按摩', 'Do not massage reddened skin'], ['護理師', 'Nurse'], ['s6', 's12']],
  '輪椅出不了家門': [['先申請評估，核定後再施工', 'Apply and get approval before buying or building'], ['別一個人硬抬硬拉', 'Do not haul her by yourself'], L1966, ['s15', 's21', 's16']],
  '傷口好癢，一直抓': [['不要抓；輕拍、冷敷、擦潤膚油', 'Do not scratch: pat, cool, moisturize'], ['紅腫熱痛、流膿、發燒：回醫院', 'Red, hot, swollen, pus or fever: go back'], ['燒燙傷門診', 'Burn clinic'], ['s7']],
  '阿嬤不想穿緊身衣': [['從幾小時開始，慢慢加長', 'Start with a few hours and build up'], ['手腳蒼白、冰冷、麻，或化膿：先停', 'Pale, cold or numb limbs, or pus: pause it'], ['陽光基金會 02-2507-8006', 'Sunshine Foundation 02-2507-8006'], ['s7']],
  '好幾天睡很少': [['撐不住，先打電話問服務', 'If you cannot keep going, call and ask for help'], 0, ['1966、照顧者專線 0800-507-272', '1966 or caregiver line 0800-507-272'], ['s1', 's17']],
  '好想哭，好久沒見朋友': [['打照顧者專線聊聊', 'Call the caregiver line and talk'], ['很難受時打 1925（24 小時）', 'Feeling very low: call 1925 (24 hours)'], LINE, ['s17']],
  '想辭掉工作': [['先問家庭照顧假，可按小時請', 'Ask about family care leave first; it can be taken by the hour'], ['一年 56 小時，併入事假計算', '56 hours a year, counted within personal leave'], HR, ['s2', 's3']],
  '好多表要填': [['住院時找出院準備小組', 'While in hospital, find the discharge planning team'], 0, L1966, ['s16', 's17']],
  '尿布錢越來越多': [['打 1957 問福利補助', 'Call 1957 about welfare help'], 0, L1957, ['s17']],
  '突然要付 2 萬': [['打 1957 問有沒有協助', 'Call 1957 to ask what help exists'], 0, L1957, ['s17']],
  '家人說：有事再叫我': [['分工談不攏，打照顧者專線問', 'Stuck on sharing the work? Call the caregiver line'], 0, LINE, ['s1', 's17']],
  '小孩有事，阿嬤也要看病': [['家庭照顧假可按小時請', 'Family care leave can be taken by the hour'], ['併入事假計算', 'It counts within personal leave'], HR, ['s2']],
  '幫忙的人兩週後才來': [['先問有哪些臨時服務', 'Ask what temporary services exist'], 0, ['1966、照顧者專線 0800-507-272', '1966 or caregiver line 0800-507-272'], ['s1', 's17']],
  '阿嬤不想練身體': [['運動會痛就停，告訴治療師', 'If exercise hurts, stop and tell the therapist'], STROKE, PT, ['s19', 's4']],
  '阿嬤不想做復健': [['照治療師教的做，不過度拉', 'Move as the therapist showed; do not overstretch'], ['痛就停；骨折、血栓處先不做', 'Stop if it hurts; skip fractures and clots'], PT, ['s19']],
  '藥太多，阿嬤吃錯了': [['請藥師幫忙看整套用藥', 'Have a pharmacist review all the medicines'], 0, ['社區藥局藥師', 'Community pharmacist'], ['s20']],
  '回家了，沒人來幫': [['打 1966 申請長照評估', 'Call 1966 for a long-term care assessment'], ['評估 2 級以上才有長照服務', 'Services need assessed level 2 or higher'], L1966, ['s16', 's17']],
  '阿嬤在浴室跌倒': [['地板保持乾，裝扶手、防滑墊', 'Keep floors dry; add grab bars and a non-slip mat'], 0, ['打 1966 問扶手補助', 'Call 1966 about grab bar subsidy'], ['s10', 's15']],
  '抱阿嬤洗澡時滑了一下': [['別一個人硬抱，用移位輔具', 'Do not lift alone; use transfer aids'], ['頭暈或不舒服就停下', 'Stop if dizzy or unwell'], ['打 1966 問沐浴椅補助', 'Call 1966 about a shower chair subsidy'], ['s21', 's15']],
  '要看病，公司不讓請假': [['家庭照顧假，雇主不得拒絕', 'Your employer cannot refuse family care leave'], ['不能因此扣全勤、考績', 'It cannot cost you attendance bonus or rating'], HR, ['s3']],
  '保險少一張證明': [['理賠文件一次交齊', 'Hand in all claim documents together'], ['沒約定期限者，15 日內給付', 'No agreed deadline: paid within 15 days'], ['保險公司', 'Your insurer'], ['s18']]
};
const both = p => {
  const a = v => v.replace(/0800-507-272|02-2507-8006|1966|1957|1925|119/g, n => `<a href="tel:${n.replace(/-/g, '')}">${n}</a>`);
  return `<span class="zh">${a(p[0])}</span><span class="en">${a(p[1])}</span>`;
};
// open=true：全部展開（重看、列印用）
function cardHTML(title, open) {
  const c = CARDS[title];
  if (!c) return '';
  const [doIt, watch, who, src] = c;
  const line = (label, v) => v ? `<p><b>${both(label)}</b>${both(v)}</p>` : '';
  const rest = line(['何時要注意', 'Watch for'], watch) + line(['找誰幫忙', 'Who helps'], who) +
    `<p class="src">${both(['來源', 'Source'])}：${src.map(k => { const s = SRC[k]; return `<a href="${s[3]}" target="_blank" rel="noopener">${both([s[0], s[1]])}</a>${s[2] === '—' ? '' : ` (${s[2]})`}`; }).join('、')}</p>`;
  return `<div class="ecard"><h4>${both(['衛教卡', 'Care card'])}<em>${both(['待護理師審核', 'Awaiting nurse review'])}</em></h4>` +
    (open ? `<h5><span>${title}</span></h5>` : '') + line(['怎麼做', 'Do this'], doIt) +
    (open ? rest : `<details><summary>${both(['看更多', 'More'])}</summary>${rest}</details>`) + '</div>';
}
