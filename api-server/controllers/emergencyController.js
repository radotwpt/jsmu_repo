const db = require('../config/db');

// @desc    Trigger an emergency signal
// @route   POST /api/emergency/signal
// @access  Private (Security)
const triggerSignal = async (req, res) => {
    const senderId = req.user.id;
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
        return res.status(400).json({ message: 'Latitude and longitude are required.' });
    }

    try {
        // Find the sender's assignment to get their project and supervisor (Komandan Regu)
        const [assignments] = await db.query(
            'SELECT project_id, reports_to_user_id FROM user_assignments WHERE user_id = ?', 
            [senderId]
        );

        if (assignments.length === 0 || !assignments[0].reports_to_user_id) {
            return res.status(404).json({ message: 'Assignment or supervisor not found for this user. Cannot send signal.' });
        }

        const assignment = assignments[0];
        const receiverId = assignment.reports_to_user_id.toString();

        const newSignal = {
            sender_user_id: senderId,
            receiver_user_id: receiverId,
            project_id: assignment.project_id,
            latitude,
            longitude,
            signal_timestamp: new Date(),
            created_at: new Date(),
            updated_at: new Date()
        };

        const [result] = await db.query('INSERT INTO emergency_signals SET ?', newSignal);
        
        // --- WebSocket Real-time Notification Logic ---
        const clients = req.app.get('clients');
        const receiverSocket = clients.get(receiverId);

        if (receiverSocket && receiverSocket.readyState === require('ws').OPEN) {
            const payload = {
                type: 'emergency_signal',
                data: {
                    signalId: result.insertId,
                    senderName: req.user.name, // Assumes user name is in the token
                    latitude,
                    longitude,
                    timestamp: newSignal.signal_timestamp,
                }
            };
            receiverSocket.send(JSON.stringify(payload));
            console.log(`Sent emergency signal to userId: ${receiverId}`);
        } else {
            console.log(`Receiver with userId: ${receiverId} is not connected.`);
        }
        // --- End of WebSocket Logic ---

        res.status(201).json({
            message: 'Emergency signal sent and logged successfully.',
            signalId: result.insertId
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get all emergency signal logs
// @route   GET /api/emergency/logs
// @access  Private (Super Admin)
const getSignalLogs = async (req, res) => {
    try {
        const query = `
            SELECT 
                es.id,
                es.latitude,
                es.longitude,
                es.signal_timestamp,
                sender.name as sender_name,
                receiver.name as receiver_name,
                p.name as project_name
            FROM emergency_signals es
            JOIN users sender ON es.sender_user_id = sender.id
            JOIN users receiver ON es.receiver_user_id = receiver.id
            JOIN projects p ON es.project_id = p.id
            ORDER BY es.signal_timestamp DESC
        `;

        const [logs] = await db.query(query);
        res.json(logs);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = {
    triggerSignal,
    getSignalLogs
};
