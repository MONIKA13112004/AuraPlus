import { useEffect, useRef, useState } from "react";
import {
  Check,
  ImagePlus,
  Loader2,
  MessageCircle,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { PRODUCTS_CATALOG } from "../data/catalog.ts";
import { askSkinAdvisorChatbotWithEngine } from "../lib/aiClient.ts";
import { ProductThumb } from "./ProductVisual.tsx";
import type { EngineMode, Product, SkinChatMessage } from "../types.ts";

interface SkinCareChatbotProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  engineMode: EngineMode;
  onAddToCart: (product: Product) => void;
  onOpenBag: () => void;
}

const STARTER_PROMPTS = [
  "Chehre par oily shine aur pimples aa rahe hain",
  "Dark spots aur dullness ke liye kya use karun?",
  "Monsoon mein baal bohot jhad rahe hain aur frizzy hain",
  "My skin feels dry and red near my cheeks",
];

function matchCatalogProducts(names: string[] = []): Product[] {
  const matched: Product[] = [];
  for (const name of names) {
    const found = PRODUCTS_CATALOG.find(
      (p) =>
        p.name.toLowerCase() === name.toLowerCase() ||
        p.name.toLowerCase().includes(name.toLowerCase()) ||
        name.toLowerCase().includes(p.name.toLowerCase())
    );
    if (found && !matched.some((m) => m.id === found.id)) {
      matched.push(found);
    }
  }
  return matched;
}

async function compressImageToBase64(
  file: File
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new Image();
      img.onerror = () => {
        const [, rawBase64 = ""] = dataUrl.split(",");
        resolve({
          base64: rawBase64,
          mimeType: file.type || "image/jpeg",
          previewUrl: dataUrl,
        });
      };
      img.onload = () => {
        const maxSide = 800;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          const [, rawBase64 = ""] = dataUrl.split(",");
          resolve({
            base64: rawBase64,
            mimeType: file.type || "image/jpeg",
            previewUrl: dataUrl,
          });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedUrl = canvas.toDataURL("image/jpeg", 0.82);
        const [, base64 = ""] = compressedUrl.split(",");
        resolve({
          base64,
          mimeType: "image/jpeg",
          previewUrl: compressedUrl,
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function SkinCareChatbot({
  open,
  onOpen,
  onClose,
  engineMode,
  onAddToCart,
  onOpenBag,
}: SkinCareChatbotProps) {
  const [messages, setMessages] = useState<SkinChatMessage[]>([
    {
      id: "chat-welcome",
      role: "assistant",
      text: "Hi! Apni skin ya hair ki problem bataiye—ya photo upload karke share karein—aur main aapko sahi AuraPulse products suggest karunga.",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [pendingImage, setPendingImage] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
    fileName: string;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid photo (JPG, PNG, or WebP).");
      return;
    }

    setUploadError(null);
    try {
      const processed = await compressImageToBase64(file);
      setPendingImage({
        ...processed,
        fileName: file.name,
      });
    } catch {
      setUploadError("Could not read that photo. Please try another image.");
    }
  }

  async function handleSend(customPrompt?: string) {
    const textToSend = (customPrompt ?? inputText).trim();
    const attachedImage = customPrompt ? null : pendingImage;

    if ((!textToSend && !attachedImage) || loading) return;

    const userMessage: SkinChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: textToSend || "Please check my uploaded photo and suggest products.",
      imagePreviewUrl: attachedImage?.previewUrl,
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!customPrompt) {
      setInputText("");
      setPendingImage(null);
    }
    setUploadError(null);
    setLoading(true);

    const res = await askSkinAdvisorChatbotWithEngine(engineMode, {
      message: userMessage.text,
      imageBase64: attachedImage?.base64,
      imageMimeType: attachedImage?.mimeType,
    });

    setLoading(false);

    const assistantMessage: SkinChatMessage = {
      id: `bot-${Date.now()}`,
      role: "assistant",
      text: res.data.reply,
      detectedConcerns: res.data.detectedConcerns,
      recommendedProductNames: res.data.recommendedProductNames,
      usageTip: res.data.usageTip,
    };

    setMessages((prev) => [...prev, assistantMessage]);
  }

  function handleQuickAddProduct(product: Product) {
    onAddToCart(product);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open Skin & Hair AI Assistant"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-indigo-950/60 hover:bg-indigo-500 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
      >
        <MessageCircle className="h-4 w-4" />
        <span>Skin &amp; Hair AI Chat</span>
      </button>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Skin & Hair AI Chat"
    >
      <div className="w-full max-w-lg bg-[#090e1a] border-l border-slate-800 h-full flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="h-4 w-4 text-indigo-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                Skin &amp; Hair AI Advisor
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                Upload a photo or share your concern to get product picks
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBag();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Bag
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Skin & Hair AI Chat"
              className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Conversation Feed */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          {messages.map((msg) => {
            const suggestedProducts =
              msg.role === "assistant"
                ? matchCatalogProducts(msg.recommendedProductNames)
                : [];

            return (
              <div
                key={msg.id}
                className={`space-y-2.5 ${
                  msg.role === "user" ? "pl-8" : "pr-4"
                }`}
              >
                <div
                  className={`rounded-xl px-4 py-3 text-xs leading-relaxed space-y-2.5 ${
                    msg.role === "user"
                      ? "bg-indigo-600/25 border border-indigo-500/35 text-slate-100 ml-auto"
                      : "bg-slate-900/90 border border-slate-800 text-slate-200"
                  }`}
                >
                  {msg.imagePreviewUrl && (
                    <img
                      src={msg.imagePreviewUrl}
                      alt="Uploaded skin or hair photo"
                      referrerPolicy="no-referrer"
                      className="max-h-44 w-auto rounded-lg object-cover border border-slate-700/80"
                    />
                  )}
                  <p>{msg.text}</p>

                  {msg.detectedConcerns && msg.detectedConcerns.length > 0 && (
                    <p className="text-[11px] text-indigo-300 pt-1 border-t border-slate-800/80">
                      Focus areas: {msg.detectedConcerns.join(" · ")}
                    </p>
                  )}

                  {msg.usageTip && (
                    <p className="text-[11px] text-slate-400">
                      <strong className="text-slate-200">How to use:</strong>{" "}
                      {msg.usageTip}
                    </p>
                  )}
                </div>

                {/* Suggested Product Cards */}
                {suggestedProducts.length > 0 && (
                  <div className="rounded-xl bg-slate-900/60 border border-slate-800 p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-300">
                        Recommended for You ({suggestedProducts.length})
                      </span>
                      {suggestedProducts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            suggestedProducts.forEach((p) => handleQuickAddProduct(p));
                          }}
                          className="text-[11px] font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
                        >
                          Add All to Bag
                        </button>
                      )}
                    </div>

                    <div className="divide-y divide-slate-800/80">
                      {suggestedProducts.map((product) => {
                        const isAdded = Boolean(addedIds[product.id]);
                        return (
                          <div
                            key={`${msg.id}-${product.id}`}
                            className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <ProductThumb
                                productName={product.name}
                                sizeClass="h-11 w-11"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-100 truncate">
                                  {product.name}
                                </p>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {product.bestFor} ·{" "}
                                  <span className="font-mono text-slate-200 tabular-nums">
                                    ₹{product.priceInr}
                                  </span>
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleQuickAddProduct(product)}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                isAdded
                                  ? "bg-emerald-600 text-white"
                                  : "bg-indigo-600 text-white hover:bg-indigo-500"
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  Added
                                </>
                              ) : (
                                <>
                                  <ShoppingBag className="h-3 w-3" />
                                  Add
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3.5 py-2.5 text-xs text-slate-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
              Checking your concern &amp; picking matching products...
            </div>
          )}
        </div>

        {/* Quick Starter Prompts + Composer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/70 space-y-3">
          {messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="text-left text-[11px] text-indigo-300 bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-md px-2.5 py-1 transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {pendingImage && (
            <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-900 border border-slate-700 p-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={pendingImage.previewUrl}
                  alt="Photo ready to analyze"
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-md object-cover border border-slate-700 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-200 truncate">
                    {pendingImage.fileName}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Photo ready · describe your problem below
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingImage(null)}
                aria-label="Remove attached photo"
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {uploadError && (
            <p className="text-[11px] text-rose-400">{uploadError}</p>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload skin or hair photo"
              aria-label="Upload photo"
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 border border-slate-700 p-2.5 text-slate-200 hover:border-indigo-400/60 hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <ImagePlus className="h-4 w-4" />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Write your problem in English or Hinglish..."
              className="flex-1 rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />

            <button
              type="submit"
              disabled={loading || (!inputText.trim() && !pendingImage)}
              aria-label="Send message"
              className="inline-flex items-center justify-center rounded-lg bg-indigo-600 p-2.5 text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
