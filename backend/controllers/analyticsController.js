const db = require('../config/db'); 

// --- 1. TRACK VISIT (Sirf Insert Karo) ---
exports.trackVisit = async (req, res) => {
  try {
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '0.0.0.0';

    // IMPORTANT: Hum check nahi kar rahe ki user pehle aaya tha ya nahi.
    // Hum bas har baar naya record daal rahe hain.
    // Isse 'Total Visits' har refresh par badhega.
    const query = 'INSERT INTO website_visits (ip_address) VALUES (?)';
    await db.query(query, [ipAddress]);

    res.status(200).json({ message: 'Visit recorded' });
  } catch (error) {
    console.error("Tracking Error:", error);
    res.status(500).json({ error: "Tracking failed" });
  }
};

// --- 2. GET STATS (Yahan Logic Hai) ---
exports.getAnalytics = async (req, res) => {
  try {
    // Logic 1: Har Bar Refresh Count (Total Rows)
    const [totalRows] = await db.query('SELECT COUNT(*) as count FROM website_visits');
    const totalVisits = totalRows[0]?.count || 0;

    // Logic 2: 1 IP Se 1 Count (Unique IPs)
    const [uniqueRows] = await db.query('SELECT COUNT(DISTINCT ip_address) as count FROM website_visits');
    const uniqueVisitors = uniqueRows[0]?.count || 0;

    // Logic 3: Aaj Ke Visits
    const [dailyRows] = await db.query('SELECT COUNT(*) as count FROM website_visits WHERE DATE(visit_time) = CURDATE()');
    const dailyVisits = dailyRows[0]?.count || 0;

    // Logic 4: Graph Data
    const [graphRows] = await db.query(`
      SELECT 
        DATE_FORMAT(visit_time, '%Y-%m-%d') as date, 
        COUNT(*) as Visits,               -- Ye dikhayega total clicks (refresh included)
        COUNT(DISTINCT ip_address) as UniqueVisits -- Ye dikhayega unique log
      FROM website_visits 
      WHERE visit_time >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) 
      GROUP BY DATE_FORMAT(visit_time, '%Y-%m-%d') 
      ORDER BY date ASC
    `);

    const graphData = graphRows.map(row => ({
      date: row.date,
      Visits: Number(row.Visits),
      Unique: Number(row.UniqueVisits)
    }));

    res.status(200).json({
      totalVisits,
      uniqueVisitors,
      dailyVisits,
      graphData
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};