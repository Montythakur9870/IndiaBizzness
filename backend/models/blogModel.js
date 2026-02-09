const db = require('../config/db');

class Blog {
    // 1. Create New Blog
    static async create(data) {
        const sql = `
            INSERT INTO blog (
                category_id, title, slug, image, slider, 
                comment, displayflag, page_title, meta_keywords, 
                meta_description, meta_content, canonical_url
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const values = [
            data.category_id || 0,
            data.title,
            data.slug,
            data.image,
            data.slider || '',
            data.comment || '',
            data.displayflag || 1, // Default Active
            data.page_title || '',
            data.meta_keywords || '',
            data.meta_description || '',
            data.meta_content || '',
            data.canonical_url || ''
        ];
        return db.execute(sql, values);
    }

    // 2. Get All Blogs
    static async getAll() {
        const sql = 'SELECT * FROM blog ORDER BY id DESC';
        const [rows] = await db.execute(sql);
        return rows;
    }

    // 3. Get Single Blog by ID
    static async getById(id) {
        const sql = 'SELECT * FROM blog WHERE id = ?';
        const [rows] = await db.execute(sql, [id]);
        return rows[0];
    }

    // 4. Get Single Blog by Slug (Frontend ke liye useful)
    static async getBySlug(slug) {
        const sql = 'SELECT * FROM blog WHERE slug = ?';
        const [rows] = await db.execute(sql, [slug]);
        return rows[0];
    }

    // 5. Update Blog
    static async update(id, data) {
        const sql = `
            UPDATE blog SET 
                category_id = ?, title = ?, slug = ?, image = ?, slider = ?, 
                comment = ?, displayflag = ?, page_title = ?, meta_keywords = ?, 
                meta_description = ?, meta_content = ?, canonical_url = ?
            WHERE id = ?
        `;
        const values = [
            data.category_id,
            data.title,
            data.slug,
            data.image,
            data.slider,
            data.comment,
            data.displayflag,
            data.page_title,
            data.meta_keywords,
            data.meta_description,
            data.meta_content,
            data.canonical_url,
            id
        ];
        return db.execute(sql, values);
    }

    // 6. Delete Blog
    static async delete(id) {
        const sql = 'DELETE FROM blog WHERE id = ?';
        return db.execute(sql, [id]);
    }
}

module.exports = Blog;