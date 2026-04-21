/**
 * Google Apps Script Backend for Live Poll
 * 
 * Instructions:
 * 1. Open Google Sheets (sheets.new).
 * 2. Go to Extensions > Apps Script.
 * 3. Replace all code in Code.gs with the code below.
 * 4. Deploy > New Deployment > Web App.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web App URL and set it as VITE_GOOGLE_APPS_SCRIPT_URL in your environment.
 */

function doGet(e) {
  const stats = getStats();
  return ContentService.createTextOutput(JSON.stringify(stats))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    // Wait up to 30 seconds for a lock to prevent race conditions during high volume
    lock.waitLock(30000); 
    
    const data = JSON.parse(e.postData.contents);
    const votes = data.votes; // Expecting an array of {category, option}
    
    if (!votes || !Array.isArray(votes)) {
      // Fallback for single vote if needed
      if (data.category && data.option) {
        incrementVote(data.category, data.option);
      } else {
        return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "No votes provided" }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    } else {
      const scriptProperties = PropertiesService.getScriptProperties();
      votes.forEach(v => {
        if (v.category && v.option) {
          const key = 'vote_' + v.category + '__' + v.option;
          const current = parseInt(scriptProperties.getProperty(key) || '0');
          scriptProperties.setProperty(key, (current + 1).toString());
        }
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: "success", stats: getStats() }))
      .setMimeType(ContentService.MimeType.JSON);
    
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function getStats() {
  const scriptProperties = PropertiesService.getScriptProperties();
  const keys = scriptProperties.getKeys();
  const stats = {};
  
  keys.forEach(key => {
    if (key.startsWith('vote_')) {
      const parts = key.replace('vote_', '').split('__');
      if (parts.length === 2) {
        const cat = parts[0];
        const opt = parts[1];
        if (!stats[cat]) stats[cat] = {};
        stats[cat][opt] = parseInt(scriptProperties.getProperty(key) || '0');
      }
    }
  });
  
  return stats;
}

function incrementVote(category, option) {
  const scriptProperties = PropertiesService.getScriptProperties();
  const key = 'vote_' + category + '__' + option;
  const current = parseInt(scriptProperties.getProperty(key) || '0');
  scriptProperties.setProperty(key, (current + 1).toString());
}
