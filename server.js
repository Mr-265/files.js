const express = require('express');
const fs = require('fs');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 1337;

const FILES_DIR = path.join(__dirname, 'files');
const PUBLIC_DIR = path.join(__dirname, 'public');

// Serve static files for streaming / downloading
app.use('/files', express.static(FILES_DIR));

// Serve public assets (CSS, JS, images, etc.)
app.use('/public', express.static(PUBLIC_DIR));

// Serve CSS (keep your existing setup for compatibility)
// app.use('/index.css', express.static(path.join(__dirname, 'index.css')));

// Root route
app.get('/', (req, res) => {
    fs.readdir(FILES_DIR, (err, files) => {
        if (err) return res.status(500).send('Unable to scan directory');

        const fileData = files.map(file => {
            const fullPath = path.join(FILES_DIR, file);
            const stats = fs.statSync(fullPath);

            const ext = path.extname(file).toLowerCase() || 'no-extension';

            return {
                name: file,
                ext: ext.replace('.', '') || 'other',
                size: stats.size,
                mtime: stats.mtime
            };
        });

        res.send(renderHTML(fileData));
    });
});

function renderHTML(files) {
    return fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
        .replace('__FILE_DATA__', JSON.stringify(files));
}

// Print banner with network interfaces
function printBanner(port) {
    const interfaces = os.networkInterfaces();

    console.log('\n====================================');
    console.log('   Server successfully started');
    console.log('====================================');

    Object.keys(interfaces).forEach(iface => {
        interfaces[iface]
            .filter(details => details.family === 'IPv4' && !details.internal)
            .forEach(details => {
                console.log(`  ➜ http://${details.address}:${port}`);
            });
    });

    console.log(`  ➜ http://localhost:${port}`);
    console.log('====================================\n');
}

app.listen(PORT, () => {
    printBanner(PORT);
});