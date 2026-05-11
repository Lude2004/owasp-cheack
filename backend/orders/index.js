const express = require('express');
const pg = require('pg');
const router = express.Router();

module.exports = function (httpRequestsTotal, dbConfig) {

    // VULNERABLE: no verifica que la orden pertenezca al usuario autenticado
    router.get('/:order_id', async (req, res) => {
        const db = new pg.Client(dbConfig);
        try {
            await db.connect();
            const orderId = parseInt(req.params.order_id);

            const result = await db.query(`
                SELECT * FROM orders WHERE id = $1
            `, [orderId]);

            if (result.rowCount === 0) {
                res.status(404).json({ error: 'Order not found' });
                return;
            }

            await db.end();
            httpRequestsTotal.inc({ endpoint: 'orders', method: 'GET', status_code: '200' });
            res.json(result.rows[0]);
        } catch (err) {
            console.error(err);
            httpRequestsTotal.inc({ endpoint: 'orders', method: 'GET', status_code: '500' });
            res.status(500).json({ error: 'Internal server error' });
        }
    });

    return router;
};