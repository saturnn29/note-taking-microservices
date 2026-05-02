const amqp = require('amqplib');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';

async function connectQueue() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();
        await channel.assertQueue('user_registered');
        
        console.log("Notification service listening for messages...");
        
        channel.consume('user_registered', (msg) => {
            if (msg !== null) {
                const data = JSON.parse(msg.content.toString());
                console.log(`Welcome email sent to user: ${data.username}`);
                channel.ack(msg);
            }
        });
    } catch (error) {
        console.error("Failed to connect to RabbitMQ", error);
        // Retry logic for environments where RabbitMQ takes a moment to start
        setTimeout(connectQueue, 5000);
    }
}

if (process.env.NODE_ENV !== 'test') {
    connectQueue();
}

module.exports = { connectQueue };
