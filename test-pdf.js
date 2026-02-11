const fs = require('fs');
const path = require('path');

async function testPdf() {
    const filePath = path.join(__dirname, 'Marico Concall Transcript.pdf');
    console.log('File exists:', fs.existsSync(filePath));
    console.log('File size:', (fs.statSync(filePath).size / 1024 / 1024).toFixed(2), 'MB');

    const buffer = fs.readFileSync(filePath);

    try {
        // Method 1: Direct import
        const pdfParse = require('pdf-parse/lib/pdf-parse.js');
        const data = await pdfParse(buffer);
        console.log('\n--- pdf-parse/lib/pdf-parse.js ---');
        console.log('Text length:', data.text.length);
        console.log('Pages:', data.numpages);
        console.log('First 500 chars:', data.text.substring(0, 500));
    } catch (err) {
        console.error('Method 1 error:', err.message);
    }

    try {
        // Method 2: Standard import
        const pdfParse = require('pdf-parse');
        const data = await pdfParse(buffer);
        console.log('\n--- pdf-parse (standard) ---');
        console.log('Text length:', data.text.length);
        console.log('Pages:', data.numpages);
        console.log('First 500 chars:', data.text.substring(0, 500));
    } catch (err) {
        console.error('Method 2 error:', err.message);
    }
}

testPdf().catch(console.error);
