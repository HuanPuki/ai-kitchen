"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

interface FridgeItem {
  id: string;
  image: string;
  name: string;
  days: number;
}

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [recognitionStatus, setRecognitionStatus] = useState<"idle" | "recognizing" | "done">("idle");
  const [recognitionResult, setRecognitionResult] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fridgeItems, setFridgeItems] = useState<FridgeItem[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const savedItems = typeof window !== "undefined" ? window.localStorage.getItem("fridgeItems") : null;
    if (savedItems) {
      try {
        setFridgeItems(JSON.parse(savedItems));
      } catch {
        setFridgeItems([]);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("fridgeItems", JSON.stringify(fridgeItems));
    }
  }, [fridgeItems]);

  useEffect(() => {
    if (recognitionStatus !== "recognizing") {
      return;
    }

    const timer = window.setTimeout(() => {
      setRecognitionStatus("done");
      setRecognitionResult("识别结果：饮料，预计 30 天后过期");
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [recognitionStatus]);

  const features = [
    {
      icon: "🎯",
      title: "AI 识别",
      description: "拍照即知食材名称和过期时间",
    },
    {
      icon: "⏰",
      title: "智能提醒",
      description: "过期前自动通知，不再浪费",
    },
    {
      icon: "🍳",
      title: "菜谱推荐",
      description: "根据现有食材，AI 推荐今日晚餐",
    },
  ];

  const handleButtonClick = () => {
    inputRef.current?.click();
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setSelectedImage(dataUrl);
      setRecognitionStatus("recognizing");
      setRecognitionResult(null);
      setSaved(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveToFridge = () => {
    if (recognitionStatus !== "done" || !selectedImage) {
      return;
    }

    const newItem: FridgeItem = {
      id: crypto.randomUUID(),
      image: selectedImage,
      name: "饮料",
      days: 30,
    };

    setFridgeItems((current) => [...current, newItem]);
    setSaved(true);
    setSuccessMessage("添加成功");
    setSelectedImage(null);
    setRecognitionStatus("idle");
    setRecognitionResult(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }

    window.setTimeout(() => {
      setSaved(false);
      setSuccessMessage(null);
    }, 2000);
  };

  const handleDeleteFridgeItem = (id: string) => {
    setFridgeItems((current) => current.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-lime-50 text-slate-800">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-lg font-bold text-white shadow-md">
            🥗
          </div>
          <span className="text-xl font-semibold tracking-tight text-emerald-700">
            AI 厨房助手
          </span>
        </div>
        <button className="rounded-full border border-emerald-200 px-4 py-2 text-sm font-medium text-emerald-700 transition hover:bg-emerald-600 hover:text-white">
          登录
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col px-4 pb-16 sm:px-6 lg:px-8">
        <section className="grid items-center gap-10 rounded-[2rem] border border-emerald-100 bg-white/80 px-6 py-12 shadow-sm backdrop-blur sm:px-10 lg:grid-cols-[1.15fr_0.85fr] lg:px-14 lg:py-16">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
              新鲜食材，智能管理
            </div>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              拍照识别食材，告别过期浪费
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600 sm:text-xl">
              AI 自动识别冰箱食材，智能提醒过期时间，推荐今日菜谱
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleButtonClick}
                className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-6 py-3 text-base font-semibold text-white shadow-lg transition hover:bg-emerald-700"
              >
                📸 拍照添加食材
              </button>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleImageChange}
            />

            {selectedImage ? (
              <div className="mt-6 rounded-3xl border border-emerald-100 bg-emerald-50 p-4 shadow-sm">
                <p className="mb-3 text-sm font-medium text-emerald-700">已选图片预览</p>
                <img
                  src={selectedImage}
                  alt="已选食材"
                  className="mx-auto w-full max-w-[300px] rounded-3xl object-contain shadow-inner"
                  style={{ height: "auto" }}
                />
                <div className="mt-4 rounded-2xl border border-emerald-100 bg-white p-4 text-slate-700 shadow-sm">
                  {recognitionStatus === "recognizing" ? (
                    <p className="text-sm font-medium text-emerald-700">AI识别中...</p>
                  ) : recognitionStatus === "done" && recognitionResult ? (
                    <p className="text-sm font-medium text-slate-800">{recognitionResult}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  disabled={recognitionStatus !== "done"}
                  onClick={handleSaveToFridge}
                  className="mt-4 inline-flex items-center justify-center rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                >
                  保存到冰箱
                </button>
              </div>
            ) : successMessage ? (
              <div className="mt-6 rounded-3xl border border-emerald-100 bg-emerald-50 p-6 text-center text-sm font-medium text-emerald-700 shadow-sm">
                {successMessage}
              </div>
            ) : (
              <div className="mt-6 rounded-3xl border border-dashed border-emerald-200 bg-emerald-50/80 p-6 text-center text-sm text-slate-500">
                点击按钮即可拍照或从相册选择食材图片
              </div>
            )}
          </div>

          <div className="rounded-[1.5rem] border border-emerald-100 bg-emerald-50 p-6 shadow-inner">
            <div className="rounded-[1.25rem] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-emerald-700">今日冰箱状态</span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                  {fridgeItems.length} 件食材
                </span>
              </div>
              {fridgeItems.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-emerald-200 bg-emerald-50/80 p-8 text-center text-sm text-slate-500">
                  冰箱还是空的，快添加第一样食材吧
                </div>
              ) : (
                <div className="space-y-3">
                  {fridgeItems.map((item) => {
                    const badgeColor =
                      item.days <= 2
                        ? "text-red-600"
                        : item.days <= 5
                        ? "text-amber-600"
                        : "text-emerald-600";

                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-16 max-w-[80px] rounded-2xl object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-slate-800">{item.name}</p>
                          <p className={`text-sm ${badgeColor}`}>
                            {item.days} 天后过期
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteFridgeItem(item.id)}
                          className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          删除
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-2xl">
                {feature.icon}
              </div>
              <h2 className="text-xl font-semibold text-slate-900">{feature.title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                {feature.description}
              </p>
            </article>
          ))}
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white/70 py-6 text-center text-sm text-slate-500">
        © 2026 AI 厨房助手
      </footer>
    </div>
  );
}
