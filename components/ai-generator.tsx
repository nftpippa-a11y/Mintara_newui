'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Wand2, Loader2, Download } from 'lucide-react';

interface AIGeneratorProps {
  onBack: () => void;
}

export function AIGenerator({ onBack }: AIGeneratorProps) {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('abstract');
  const [quality, setQuality] = useState([7]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const styles = ['abstract', 'realistic', 'cyberpunk', 'fantasy', 'minimalist', 'surreal'];

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setGeneratedImage('/placeholder.svg?height=400&width=400');
    setIsGenerating(false);
  };

  if (generatedImage) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Generated NFT</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setGeneratedImage(null)}
          >
            ← Try Again
          </Button>
        </div>

        <Card className="bg-card border-border overflow-hidden">
          <div className="aspect-square">
            <img
              src={generatedImage}
              alt="Generated NFT"
              className="w-full h-full object-cover"
            />
          </div>
        </Card>

        <Card className="bg-card border-border p-4">
          <p className="text-sm text-muted-foreground mb-2">Prompt Used</p>
          <p className="text-sm">{prompt}</p>
        </Card>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            className="border-border hover:bg-background hover:border-primary"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Mint NFT
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">AI NFT Generator</h2>
        <p className="text-sm text-muted-foreground">
          Describe your vision and our AI will create a unique NFT
        </p>
      </div>

      <div className="space-y-4">
        {/* Prompt Input */}
        <div>
          <label className="text-sm font-semibold block mb-2">Your Vision</label>
          <Textarea
            placeholder="Describe the NFT you want to create (e.g., 'A majestic blue dragon with golden scales flying through a starfield')"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="bg-card border-border min-h-24 resize-none"
          />
          <p className="text-xs text-muted-foreground mt-1">
            {prompt.length}/200 characters
          </p>
        </div>

        {/* Style Selection */}
        <div>
          <label className="text-sm font-semibold block mb-3">Art Style</label>
          <div className="grid grid-cols-3 gap-2">
            {styles.map((s) => (
              <button
                key={s}
                onClick={() => setStyle(s)}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  style === s
                    ? 'bg-primary text-primary-foreground border border-primary'
                    : 'bg-card border border-border text-foreground hover:border-primary'
                }`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Quality Slider */}
        <div>
          <label className="text-sm font-semibold block mb-3">
            Quality: <span className="text-primary">{quality[0]}/10</span>
          </label>
          <Slider
            value={quality}
            onValueChange={setQuality}
            max={10}
            min={1}
            step={1}
            className="w-full"
          />
        </div>

        {/* Generate Button */}
        <Button
          onClick={handleGenerate}
          disabled={!prompt || isGenerating}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-base font-semibold"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4 mr-2" />
              Generate NFT
            </>
          )}
        </Button>
      </div>

      <Card className="bg-background/50 border-border p-4">
        <p className="text-xs text-muted-foreground">
          💡 <strong>Tip:</strong> Be specific with colors, objects, and emotions for better results.
        </p>
      </Card>
    </div>
  );
}
