const https = require('https');
const fs = require('fs');
const path = require('path');

const images = {
  'sontung.jpg': 'https://i.imgur.com/NQf0JrF.jpg',
  'sontung-album.jpg': 'https://i.imgur.com/YHf89Tn.jpg',
  'jack.jpg': 'https://i.imgur.com/q2Lk6Hn.jpg',
  'jack-album.jpg': 'https://i.imgur.com/XmYw7Ij.jpg',
  'hoangthuylinh.jpg': 'https://i.imgur.com/8YKf7Xn.jpg',
  'hoangthuylinh-album.jpg': 'https://i.imgur.com/P9KVpNm.jpg',
  'den.jpg': 'https://i.imgur.com/LZwXDq2.jpg',
  'den-album.jpg': 'https://i.imgur.com/mN3TtK6.jpg'
};

const downloadImage = (url, filename) => {
  return new Promise((resolve, reject) => {
    const targetPath = path.join(__dirname, '../src/assets/images/artists', filename);
    
    // Delete existing file if it exists
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }

    const request = https.get(url, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        // Handle redirects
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

    // Set timeout
    request.setTimeout(10000, () => {
      request.destroy();
      reject(new Error(`Timeout downloading ${filename}`));
    });
  });
};

// Create directory if it doesn't exist
const dir = path.join(__dirname, '../src/assets/images/artists');
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Download all images
Promise.all(
  Object.entries(images).map(([filename, url]) => 
    downloadImage(url, filename)
      .catch(err => {
        console.error(`Failed to download ${filename}:`, err.message);
        return null;
      })
  )
).then(() => {
  console.log('All downloads completed');
}).catch(err => {
  console.error('Error during downloads:', err);
}); 