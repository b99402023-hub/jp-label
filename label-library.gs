// Run setup once using your PRIVATE Google account. Keep the token private.
function setup() {
  const p=PropertiesService.getScriptProperties();
  if(!p.getProperty('SHEET_ID')){
    const book=SpreadsheetApp.create('日本語｜實際列印貼紙庫');
    const sh=book.getSheets()[0];sh.setName('PRINTED');
    sh.appendRow(['event_id','printed_at_utc','label_markup','size_mm','printer','result','received_at_utc']);
    sh.setFrozenRows(1);sh.getRange('A:G').setNumberFormat('@');
    p.setProperty('SHEET_ID',book.getId());
  }
  if(!p.getProperty('WRITE_TOKEN'))p.setProperty('WRITE_TOKEN',Utilities.getUuid()+Utilities.getUuid());
  console.log('Google Sheet: https://docs.google.com/spreadsheets/d/'+p.getProperty('SHEET_ID')+'/edit');
  console.log('Private write token: '+p.getProperty('WRITE_TOKEN'));
}
function reply(x){return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);}
function safeCell(s){return /^[=+\-@]/.test(s)?"'"+s:s;}
function doPost(e){
  try{
    const p=PropertiesService.getScriptProperties();
    const key=p.getProperty('WRITE_TOKEN'),sheetId=p.getProperty('SHEET_ID');
    const raw=e&&e.postData&&e.postData.contents;
    if(!raw||raw.length>10000)return reply({ok:false,error:'invalid'});
    const q=JSON.parse(raw);
    if(!key||!sheetId||q.token!==key)return reply({ok:false,error:'unauthorized'});
    const d=q.event;
    if(!d||!/^[a-zA-Z0-9-]{8,100}$/.test(d.id)||typeof d.label!=='string'||!d.label.trim()||d.label.length>500||!['30','50'].includes(d.size)||d.result!=='printer_reported_complete'||typeof d.at!=='string'||!Number.isFinite(Date.parse(d.at)))return reply({ok:false,error:'invalid event'});
    const lock=LockService.getScriptLock();
    if(!lock.tryLock(10000))return reply({ok:false,error:'busy'});
    try{
      const sh=SpreadsheetApp.openById(sheetId).getSheetByName('PRINTED');
      const n=sh.getLastRow();
      if(n>1&&sh.getRange(2,1,n-1,1).createTextFinder(d.id).matchEntireCell(true).findNext())return reply({ok:true,id:d.id,duplicate:true});
      sh.appendRow([d.id,new Date(d.at).toISOString(),safeCell(d.label),d.size,'D110_M',d.result,new Date().toISOString()]);
      SpreadsheetApp.flush();return reply({ok:true,id:d.id});
    }finally{lock.releaseLock();}
  }catch(err){return reply({ok:false,error:'write failed'});}
}
