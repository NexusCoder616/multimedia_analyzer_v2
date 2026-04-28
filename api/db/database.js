// In-memory database mock for Vercel stability
// Native modules like better-sqlite3 often fail on serverless environments.
const history = [];
const jobs = {};

const db = {
  prepare: (query) => {
    const q = query.toLowerCase();
    return {
      run: (...params) => {
        if (q.includes('insert into analysis_history')) {
          history.unshift({
            id: history.length + 1,
            media_type: params[0],
            format: params[1],
            original_size: params[2],
            compressed_size: params[3],
            quality: params[4],
            compression_type: params[5],
            timestamp: new Date().toISOString()
          });
        } else if (q.includes('insert into jobs')) {
          const id = params[0];
          jobs[id] = { 
            id, 
            status: params[1], 
            type: params[2], 
            progress: 0, 
            created_at: new Date().toISOString(), 
            updated_at: new Date().toISOString() 
          };
        } else if (q.includes('update jobs')) {
          // Simplified job update logic
          const jobId = params[params.length - 1];
          if (jobs[jobId]) {
            if (q.includes('status = ?')) jobs[jobId].status = params[0];
            if (q.includes('result = ?')) {
              // Store as object in memory, controller will handle it
              try {
                jobs[jobId].result = typeof params[0] === 'string' ? JSON.parse(params[0]) : params[0];
              } catch(e) {
                jobs[jobId].result = params[0];
              }
            }
            jobs[jobId].updated_at = new Date().toISOString();
          }
        }
        return { lastInsertRowid: history.length };
      },
      all: () => {
        if (q.includes('from analysis_history')) return history;
        return [];
      },
      get: (...params) => {
        if (q.includes('from jobs')) {
          return jobs[params[0]] || null;
        }
        return null;
      }
    };
  },
  exec: () => {}
};

console.log("🚀 Using in-memory database fallback for Vercel");

module.exports = db;
