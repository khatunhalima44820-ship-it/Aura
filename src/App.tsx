import React, { useState, useRef, useEffect } from 'react';
import { saveAs } from 'file-saver';

import { Settings, Plus } from 'lucide-react';

// Assuming these are provided by the environment
declare const window: Window & typeof globalThis & { aistudio: any };

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [outputImgSrc, setOutputImgSrc] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [modelEngine, setModelEngine] = useState('flux'); // Default to high detail Pollinations model
  const [seed, setSeed] = useState(Math.floor(Math.random() * 1000000));
  const [referenceImage, setReferenceImage] = useState<string | null>(null);


  const fileInputRef = useRef<HTMLInputElement>(null);
  const outputImgRef = useRef<HTMLImageElement>(null);



  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateImage = async () => {
    if (!prompt.trim()) return;


    setIsLoading(true);
    setShowSettings(false);
    setOutputImgSrc('');

    try {
      const POLLINATIONS_API_KEY = 'sk_F1P0py3HDWePJgysQw4frE90y5DDO2nS';
      let w = 1024, h = 1024;
      if (aspectRatio === '16:9') h = 576;
      if (aspectRatio === '9:16') w = 576;

      const url = `https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}?model=${modelEngine}&seed=${seed}&width=${w}&height=${h}&nologo=true`;

      const response = await fetch(url, { headers: { 'Authorization': `Bearer ${POLLINATIONS_API_KEY}` } });
      const blob = await response.blob();
      const imageUrl = URL.createObjectURL(blob);

      if (imageUrl) {
        setOutputImgSrc(imageUrl);
      } else {
        alert('Image generation failed.');
      }
    } catch (error: any) {
      console.error('Image generation error:', error);
      alert('Image generation failed. Please try again.');
    } finally {
      setIsLoading(false);
      if (outputImgRef.current) {
        outputImgRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const startPressTimer = () => {
    if (outputImgSrc) {
      // Using a short delay to differentiate click from long press
      const pressTimer = setTimeout(() => {
        saveAs(outputImgSrc, `ai-studio-${Date.now()}.jpg`);
      }, 800);
      return () => clearTimeout(pressTimer);
    }
    return () => {};
  };



  return (
    <div className="bg-black text-white font-sans overflow-x-hidden min-h-screen leading-relaxed">
      <header className="sticky top-0 z-50 w-full h-[180px] bg-neutral-800/85 backdrop-blur-xl border-b border-white/10 rounded-b-[40px] px-6 pb-5 pt-10 flex flex-col shadow-2xl">
        <div className="flex-1 flex flex-col">
          <textarea
            id="promptInput"
            className="flex-1 bg-transparent border-none outline-none text-white text-[1.6rem] resize-none w-full font-light placeholder:text-white/15"
            placeholder="Enter your prompt..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          ></textarea>
        </div>

        <div className="flex flex-col justify-end relative">
          <div className="flex items-center gap-3 pb-6">
            <button
              className="w-12 h-12 rounded-full bg-white/8 border border-white/10 text-white flex items-center justify-center cursor-pointer transition-all duration-200 hover:bg-white/15"
              onClick={() => fileInputRef.current?.click()}
            >
              <Plus size={24} />
            </button>
            <div className="bg-white/8 text-white px-6 py-2.5 rounded-[30px] text-base font-medium border border-white/10">Image</div>
            <button
              className="w-12 h-12 rounded-full bg-white/8 border border-white/10 text-white flex items-center justify-center cursor-pointer transition-all duration-200 hover:bg-white/15"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings size={20} />
            </button>
            {referenceImage && (
              <img src={referenceImage} alt="Reference" className="w-12 h-12 rounded-full object-cover border-2 border-white/30" />
            )}
          </div>

          {showSettings && (
            <div
              id="settingsPanel"
              className="absolute bottom-[95px] left-0 w-60 bg-neutral-700/95 backdrop-blur-xl p-5 rounded-[28px] flex flex-col gap-4 border border-white/10 z-50"
            >
              <div className="flex flex-col">
                <label className="text-xs text-white/40 mb-1.5 block uppercase tracking-wide">Aspect Ratio</label>
                <select
                  id="ratio"
                  className="w-full bg-black text-white border border-white/10 px-3 py-2.5 rounded-xl outline-none appearance-none"
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                >
                  <option value="1:1">1:1 Square</option>
                  <option value="16:9">16:9 Cinema</option>
                  <option value="9:16">9:16 Portrait</option>
                </select>
              </div>
              <div className="flex flex-col">
                <label className="text-xs text-white/40 mb-1.5 block uppercase tracking-wide">Model Engine</label>
                <select
                  id="model"
                  className="w-full bg-black text-white border border-white/10 px-3 py-2.5 rounded-xl outline-none appearance-none"
                  value={modelEngine}
                  onChange={(e) => setModelEngine(e.target.value)}
                >
                  <option value="flux">Flux (High Detail)</option>
                  <option value="turbo">Turbo (Speed)</option>
                </select>
              </div>
              <div className="flex flex-col">
                <label className="text-xs text-white/40 mb-1.5 block uppercase tracking-wide">Seed</label>
                <input
                  type="number"
                  className="w-full bg-black text-white border border-white/10 px-3 py-2.5 rounded-xl outline-none appearance-none"
                  value={seed}
                  onChange={(e) => setSeed(Number(e.target.value))}
                />
              </div>
            </div>
          )}

          <input type="file" id="fileInput" ref={fileInputRef} hidden accept="image/*" onChange={handleFileChange} />
          <button
            className="absolute bottom-6 right-0 bg-white w-12 h-12 rounded-full flex items-center justify-center cursor-pointer border-none shadow-xl hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleGenerateImage}
            disabled={isLoading}
          >
            <div className="w-2.5 h-2.5 border-t-[1.5px] border-r-[1.5px] border-black transform -rotate-45 mt-1"></div>
          </button>
        </div>
      </header>

      <main className="px-5 py-10 flex flex-col items-center min-h-screen">
        {isLoading && (
          <div className="w-10 h-10 border-4 border-white/10 border-t-white rounded-full animate-spin mt-10"></div>
        )}
        {outputImgSrc && (
          <img
            ref={outputImgRef}
            src={outputImgSrc}
            alt="Generated Image"
            className="w-full max-w-3xl h-auto mt-10 rounded-xl shadow-lg cursor-pointer select-none"
            onMouseDown={startPressTimer}
            onMouseUp={startPressTimer}
            onTouchStart={startPressTimer}
            onTouchEnd={startPressTimer}
            referrerPolicy="no-referrer"
          />
        )}
        {!isLoading && !outputImgSrc && (
          <p className="text-neutral-800 mt-10">Generate an image</p>
        )}
      </main>
    </div>
  );
}
