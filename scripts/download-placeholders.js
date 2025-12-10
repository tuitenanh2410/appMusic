const https = require('https');
const fs = require('fs');
const path = require('path');

const placeholders = {
  'artist.jpg': 'https://i.imgur.com/8csqtkR.png', // Default artist avatar
  'album.jpg': 'https://i.imgur.com/MtHXzBk.png'   // Default album cover
};

const downloadImage = (url, filename) => {
  return new Promise((resolve, reject) => {
    const targetPath = path.join(__dirname, '../src/assets/images/placeholder', filename);
    
    // Delete existing file if it exists
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }

    const request = https.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        downloadImage(response.headers.location, filename)
          .then(resolve)
          .catch(reject);
        return;
      }

      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download ${filename}: Status code ${response.statusCode}`));
        return;
      }

      const fileStream = fs.createWriteStream(targetPath);
      response.pipe(fileStream);

      fileStream.on('finish', () => {
        fileStream.close();
        console.log(`Downloaded: ${filename}`);
        resolve();
      });

      fileStream.on('error', (err) => {
        fs.unlink(targetPath, () => reject(err));
      });
    });

    request.on('error', (err) => {
      reject(new Error(`Error downloading ${filename}: ${err.message}`));
    });

    request.setTimeout(10000, () => {
      request.destroy();
      reject(new Error(`Timeout downloading ${filename}`));
    });
  });
};

// Create directory if it doesn't exist
const dir = path.join(__dirname, '../src/assets/images/placeholder');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Download all placeholders
Promise.all(
  Object.entries(placeholders).map(([filename, url]) => 
    downloadImage(url, filename)
      .catch(err => {
        console.error(`Failed to download ${filename}:`, err.message);
        return null;
      })
  )
).then(() => {
  console.log('All placeholder downloads completed');
}).catch(err => {
  console.error('Error during downloads:', err);
}); 