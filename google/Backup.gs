// Add as Backup.gs alongside Code.gs. No web routes or automatic deletion.
function backupCatalogue(){
 const lock=LockService.getScriptLock();lock.waitLock(25000);
 try{
 const p=PropertiesService.getScriptProperties(),sheet=p.getProperty('sheet');
 if(!sheet)throw Error('Missing catalogue. Use the existing Vinod Apps Script project.');
 const file=DriveApp.getFileById(sheet);
 const folder=p.getProperty('backupFolder')?DriveApp.getFolderById(p.getProperty('backupFolder')):DriveApp.createFolder('Vinod Enterprise - private sheet backups');
 if(folder.getSharingAccess()!==DriveApp.Access.PRIVATE||folder.getEditors().length||folder.getViewers().length)throw Error('Backup folder must not be shared.');
 p.setProperty('backupFolder',folder.getId());
 const stamp=Utilities.formatDate(new Date(),'Asia/Kolkata','yyyy-MM-dd');
 const name='Vinod Catalogue '+stamp;
 if(!folder.getFilesByName(name).hasNext())file.makeCopy(name,folder);
 console.log('Backup folder: '+folder.getUrl());
 }finally{lock.releaseLock()}
}
function enableDailyBackup(){
 backupCatalogue();
 if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='backupCatalogue'))ScriptApp.newTrigger('backupCatalogue').timeBased().everyDays(1).atHour(3).inTimezone('Asia/Kolkata').create();
}
function stopDailyBackup(){ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='backupCatalogue').forEach(t=>ScriptApp.deleteTrigger(t));}
