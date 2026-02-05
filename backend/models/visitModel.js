const db = require('../config/db');

class Analytics {
    // 1. Visit Store Karna
    static async trackVisit(ip) {
        // Sirf IP store kar rahe hain, time DB default handle karega
        return db.execute('INSERT INTO website_visits (ip_address) VALUES (?)', [ip]);
    }

    // 2. Data Fetch Logic based on Period
    static async getStats(period) {
        try {
            // A. Basic Totals
            const [totalRes] = await db.query('SELECT COUNT(*) as total FROM website_visits');
            const totalVisits = totalRes[0].total;

            const [uniqueRes] = await db.query('SELECT COUNT(DISTINCT ip_address) as unique_visits FROM website_visits');
            const uniqueVisitors = uniqueRes[0].unique_visits;

            const [dailyRes] = await db.query('SELECT COUNT(*) as today FROM website_visits WHERE DATE(visit_time) = CURDATE()');
            const dailyVisits = dailyRes[0].today;

            // B. Dynamic Graph Data (The Magic Logic) 🪄
            let sql = "";
            
            if (period === 'day') {
                // 🕒 Last 24 Hours -> Group by Hour (e.g., 1 PM, 2 PM)
                // MySQL format %l %p gives '1 PM', '2 PM'
                sql = `
                    SELECT DATE_FORMAT(visit_time, '%l %p') as name, COUNT(*) as Visits 
                    FROM website_visits 
                    WHERE visit_time >= NOW() - INTERVAL 24 HOUR 
                    GROUP BY DATE_FORMAT(visit_time, '%Y-%m-%d %H'), name
                    ORDER BY visit_time ASC
                `;
            } 
            else if (period === 'month') {
                // 📆 Last 30 Days -> Group by Date (e.g., 01 Feb, 02 Feb)
                sql = `
                    SELECT DATE_FORMAT(visit_time, '%d %b') as name, COUNT(*) as Visits 
                    FROM website_visits 
                    WHERE visit_time >= CURDATE() - INTERVAL 30 DAY 
                    GROUP BY DATE(visit_time), name
                    ORDER BY visit_time ASC
                `;
            } 
            else if (period === 'year') {
                // 🗓️ Last 12 Months -> Group by Month Name (e.g., Jan, Feb)
                sql = `
                    SELECT DATE_FORMAT(visit_time, '%b') as name, COUNT(*) as Visits 
                    FROM website_visits 
                    WHERE visit_time >= CURDATE() - INTERVAL 12 MONTH 
                    GROUP BY DATE_FORMAT(visit_time, '%Y-%m'), name
                    ORDER BY visit_time ASC
                `;
            } 
            else {
                // Default: Week (Last 7 Days) -> Group by Day Name (e.g., Mon, Tue)
                sql = `
                    SELECT DATE_FORMAT(visit_time, '%a') as name, COUNT(*) as Visits 
                    FROM website_visits 
                    WHERE visit_time >= CURDATE() - INTERVAL 7 DAY 
                    GROUP BY DATE(visit_time), name
                    ORDER BY visit_time ASC
                `;
            }

            const [graphData] = await db.query(sql);

            // C. Conversion Rate Calc
            const conversionRate = totalVisits > 0 
                ? ((uniqueVisitors / totalVisits) * 100).toFixed(1) 
                : 0;

            return {
                totalVisits,
                uniqueVisitors,
                dailyVisits, 
                conversionRate,
                graphData
            };

        } catch (error) {
            throw error;
        }
    }
}

module.exports = Analytics;