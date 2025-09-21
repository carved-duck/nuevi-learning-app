# NuEVI Learning App

An interactive web application for learning the NuEVI wind controller, built with Next.js, TypeScript, and Tailwind CSS.

## Features

### 🎼 Fingering Charts
- Interactive fingering diagrams for all notes
- Visual key layout representation
- Note frequency and MIDI number display
- Easy note selection interface

### 🫁 Breath Training
- Multiple breathing exercises (steady, crescendo, diminuendo, waves)
- Real-time breath pressure visualization
- Configurable exercise duration and targets
- Performance feedback and scoring

### 🎵 Scale Practice
- Major scale practice with visual feedback
- Adjustable tempo (60-140 BPM)
- Ascending, descending, and both direction modes
- Real-time metronome with beat visualization
- Scale note progression tracking

### 🎮 Rhythm Game
- Interactive rhythm challenges
- Multiple difficulty levels and patterns
- Real-time scoring with accuracy tracking
- Keyboard and click controls
- Streak counter and performance metrics

### 🎹 Web MIDI Integration
- Real-time MIDI device detection
- NuEVI-specific controller mapping (breath controller #2, mod wheel #1)
- Live MIDI note and control change monitoring
- Browser-based MIDI communication

## Technology Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **MIDI**: Web MIDI API
- **Icons**: Heroicons (via SVG)

## Getting Started

### Prerequisites
- Node.js 18+ 
- A modern browser with Web MIDI API support (Chrome, Edge, Opera)
- NuEVI wind controller (optional, app works with simulation)

### Installation

1. Navigate to the project directory:
```bash
cd nuevi-learning-app
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── fingering-charts/   # Fingering charts page
│   ├── breath-training/    # Breath training exercises
│   ├── scale-practice/     # Scale practice with metronome
│   ├── rhythm-game/        # Interactive rhythm game
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable React components
│   └── MidiStatus.tsx     # MIDI connection status widget
├── lib/                   # Utility libraries
│   └── midi.ts           # Web MIDI API wrapper
├── types/                 # TypeScript type definitions
│   ├── nuevi.ts          # NuEVI-specific types
│   └── webmidi.d.ts      # Web MIDI API types
└── globals.css           # Global styles
```

## MIDI Support

The app includes comprehensive Web MIDI API integration:

- **Automatic device detection**: Finds and connects to MIDI input/output devices
- **Real-time monitoring**: Live display of MIDI notes and controller data
- **NuEVI optimization**: Special handling for NuEVI breath controller (CC#2) and mod wheel (CC#1)
- **Cross-browser compatibility**: Works in Chrome, Edge, and Opera

### Connecting Your NuEVI

1. Connect your NuEVI to your computer via USB
2. Open the app in a Web MIDI compatible browser
3. The MIDI Status widget will show connection status
4. Grant MIDI permissions when prompted
5. Your NuEVI should appear in the connected devices list

## Development

### Adding New Features

The app is designed to be easily extensible:

1. **New exercises**: Add to the respective page components
2. **MIDI handlers**: Extend the `MidiManager` class in `src/lib/midi.ts`
3. **Types**: Add new type definitions to `src/types/nuevi.ts`
4. **Styling**: Use Tailwind CSS utility classes

### Code Style

- TypeScript strict mode enabled
- ESLint configuration included
- Tailwind CSS for styling
- Component-based architecture
- Functional components with hooks

## Browser Compatibility

- ✅ Chrome 43+
- ✅ Edge 79+
- ✅ Opera 33+
- ❌ Firefox (Web MIDI API not supported)
- ❌ Safari (Web MIDI API not supported)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with a NuEVI if possible
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Built for the NuEVI wind controller community
- Inspired by modern music education tools
- Uses Web MIDI API for real-time interaction