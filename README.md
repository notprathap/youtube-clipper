# YouTube Video Clipper

A web application that allows you to create highlight reels from videos by selecting specific time segments and combining them into a single video. All processing happens locally in your browser - no server uploads required!

## Features

- **Client-side Processing**: All video processing happens in your browser using ffmpeg.wasm
- **Privacy-First**: No data is sent to any server - everything stays on your device
- **Easy to Use**: Simple interface to add multiple clip segments
- **Time-based Selection**: Specify clips using HH:MM:SS format
- **Direct Download**: Download your compiled highlight reel instantly

## Live Demo

Visit the live application at: `https://[your-username].github.io/youtube-clipper/`

## How to Use

### Method 1: Upload Video File (Recommended)

1. **Download the YouTube video** to your computer first:
   - Install [yt-dlp](https://github.com/yt-dlp/yt-dlp) (recommended) or [youtube-dl](https://youtube-dl.org/)
   - Run: `yt-dlp [YouTube URL]` or `youtube-dl [YouTube URL]`
   - This will download the video to your computer

2. **Upload the video** to the web app:
   - Click on "Choose a video file" button
   - Select your downloaded video file

3. **Define your clips**:
   - Enter start and end times in HH:MM:SS format (e.g., 00:01:30 for 1 minute 30 seconds)
   - Click "+ Add Another Clip" to add more segments
   - Clips will be combined in the order you define them

4. **Generate your highlight reel**:
   - Click "Create Highlight Reel"
   - Wait for processing to complete
   - Download your compiled video!

### Method 2: YouTube URL (Limited)

Due to CORS restrictions and YouTube's terms of service, direct YouTube downloading in the browser is unreliable and not recommended. Please use Method 1 instead.

## Installing yt-dlp

### Windows
```bash
# Using winget
winget install yt-dlp

# Or download from https://github.com/yt-dlp/yt-dlp/releases
```

### macOS
```bash
# Using Homebrew
brew install yt-dlp
```

### Linux
```bash
# Using pip
pip install yt-dlp

# Or using your package manager
sudo apt install yt-dlp  # Debian/Ubuntu
sudo pacman -S yt-dlp    # Arch
```

## Time Format

All times must be in **HH:MM:SS** format:
- `00:00:30` - 30 seconds
- `00:01:45` - 1 minute 45 seconds
- `01:30:00` - 1 hour 30 minutes

## Examples

### Creating a Gaming Highlight Reel

1. Download your gaming video using yt-dlp
2. Upload it to the app
3. Add your best moments:
   - Clip 1: `00:02:15` to `00:02:45` (epic kill)
   - Clip 2: `00:05:30` to `00:06:00` (another great play)
   - Clip 3: `00:12:00` to `00:12:30` (final moment)
4. Click "Create Highlight Reel"
5. Download your 1.5 minute highlight video!

### Creating a Tutorial Summary

1. Upload your full tutorial video
2. Extract key sections:
   - Clip 1: `00:00:00` to `00:00:30` (intro)
   - Clip 2: `00:05:00` to `00:07:00` (main concept)
   - Clip 3: `00:15:00` to `00:16:00` (conclusion)
3. Generate a concise summary video

## Technical Details

### Technologies Used

- **HTML/CSS/JavaScript**: Core web technologies
- **[ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm)**: WebAssembly port of FFmpeg for video processing
- **GitHub Pages**: Static site hosting

### How It Works

1. Video files are loaded into the browser's memory
2. FFmpeg.wasm (compiled to WebAssembly) processes the video entirely in your browser
3. Clips are extracted based on your time specifications
4. Clips are concatenated into a single output file
5. The result is available for download

### Browser Compatibility

This app requires a modern browser with WebAssembly support:
- ✅ Chrome/Edge 90+
- ✅ Firefox 89+
- ✅ Safari 15+

### Limitations

- **File Size**: Large video files (>1GB) may cause performance issues or crashes depending on your device's RAM
- **Processing Time**: Processing time depends on video size and number of clips (typically 1-5 minutes)
- **Browser Memory**: Ensure you have enough available RAM (recommend 4GB+ free)
- **Direct YouTube Download**: Not supported due to CORS/TOS - use yt-dlp instead

## Development

### Local Development

1. Clone the repository:
```bash
git clone https://github.com/[your-username]/youtube-clipper.git
cd youtube-clipper
```

2. Serve the files using any local server:
```bash
# Python 3
python -m http.server 8000

# Node.js
npx serve

# PHP
php -S localhost:8000
```

3. Open `http://localhost:8000` in your browser

### Project Structure

```
youtube-clipper/
├── index.html      # Main HTML file
├── styles.css      # Styling
├── app.js          # Application logic
└── README.md       # Documentation
```

## Deployment to GitHub Pages

1. Push your code to GitHub
2. Go to repository Settings > Pages
3. Set Source to "main" branch
4. Your app will be available at `https://[username].github.io/youtube-clipper/`

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Privacy

This application:
- ✅ Processes everything locally in your browser
- ✅ Does NOT upload videos to any server
- ✅ Does NOT collect any analytics or user data
- ✅ Does NOT use cookies
- ✅ Works completely offline after initial page load

## Troubleshooting

### "Out of Memory" Error
- Try with a smaller video file
- Close other browser tabs
- Use a more compressed version of your video

### Processing is Very Slow
- This is normal for large files or many clips
- Be patient - complex videos can take several minutes
- Consider reducing video resolution before uploading

### Clips Are Not Aligned Properly
- Make sure your time format is exactly HH:MM:SS
- Verify times don't exceed video duration
- Check that end time is after start time

## Credits

- FFmpeg.wasm team for the amazing WebAssembly port
- YouTube for the inspiration
- The open-source community

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify your video file is valid
3. Try with a smaller video file
4. Open an issue on GitHub

---

Made with ❤️ for creators who want to make highlight reels quickly and privately.
