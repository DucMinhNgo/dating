'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Calendar as CalendarIcon,
  Utensils,
  ChevronRight,
  ChevronLeft,
  Check,
  Send,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

/* ─── Types ─── */
interface FoodItem {
  id: string;
  name: string;
  icon: string;
  image: string;
  description: string;
  tags: string[];
}

/* ─── Data ─── */
const FOODS: FoodItem[] = [
  {
    id: 'sushi',
    name: 'Sushi & Sashimi',
    icon: '🍣',
    image: '/images/sushi.png',
    description: 'Những cuộn sushi tươi ngon chuẩn vị Nhật, kết hợp cùng sashimi cá hồi béo ngậy tan trong miệng.',
    tags: ['Nhật Bản', 'Tươi Ngon', 'Lãng Mạn']
  },
  {
    id: 'steak',
    name: 'Steak & Rượu Vang',
    icon: '🥩',
    image: '/images/steak.png',
    description: 'Bít tết bò Mỹ hảo hạng nướng chín vừa mọng nước, dùng kèm măng tây và ly vang đỏ nồng nàn.',
    tags: ['Tây Âu', 'Sang Trọng', 'Nến & Hoa']
  },
  {
    id: 'hotpot',
    name: 'Lẩu Nóng Hổi',
    icon: '🍲',
    image: '/images/hotpot.png',
    description: 'Nồi lẩu Thái chua cay sôi sùng sục đầy ắp hải sản và bò Mỹ, ăn kèm các loại nấm và rau tươi.',
    tags: ['Ấm Áp', 'Sum Họp', 'Đậm Đà']
  },
  {
    id: 'bbq',
    name: 'Nướng Hàn Quốc',
    icon: '🥓',
    image: '/images/bbq.png',
    description: 'Ba chỉ bò Mỹ cuộn nấm, dẻ sườn bò nướng xèo xèo trên bếp than hồng cùng panchan chuẩn vị.',
    tags: ['Hàn Quốc', 'Ấm Áp', 'No Nê']
  },
  {
    id: 'boke',
    name: 'Quán Ăn Bờ Kè',
    icon: '🍻',
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
    description: 'Thưởng thức hải sản tươi sống lộng gió sông mát mẻ, không khí nhộn nhịp, chill chill cực kỳ thoải mái.',
    tags: ['Bờ Kè', 'Lộng Gió', 'Hải Sản']
  },
  {
    id: 'steamed',
    name: 'Đồ Hấp Thanh Đạm',
    icon: '🥟',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80',
    description: 'Thưởng thức các món hấp thanh mát, tốt cho sức khỏe như dimsum nóng hổi, hải sản hấp giữ trọn vị ngọt.',
    tags: ['Thanh Đạm', 'Khỏe Mạnh', 'Nóng Hổi']
  },
  {
    id: 'pasta',
    name: 'Mỳ Ý Truffle',
    icon: '🍝',
    image: '/images/pasta.png',
    description: 'Mỳ Ý sốt kem nấm Truffle thơm lừng, rắc thêm phô mai Parmesan bào nhuyễn sang xịn mịn.',
    tags: ['Ý', 'Béo Ngậy', 'Nhẹ Nhàng']
  },
  {
    id: 'dessert',
    name: 'Bánh Ngọt & Cà Phê',
    icon: '🍰',
    image: '/images/dessert.png',
    description: 'Thưởng thức những chiếc bánh ngọt mousse mâm xôi cầu kỳ cùng ly Latte Art vẽ hình thiên nga.',
    tags: ['Ngọt Ngào', 'Chill', 'Chụp Ảnh']
  }
];

const MONTH_NAMES = [
  'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
];
const DAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const DAY_NAMES_FULL = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/* ─── Helpers ─── */
function toDateId(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDateStr(d: Date): string {
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function getDayName(d: Date): string {
  return DAY_NAMES_FULL[d.getDay()];
}

function getCalendarDays(year: number, month: number) {
  // month is 0-indexed
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();

  // getDay() returns 0=Sun. We want Mon=0, so adjust.
  let startDow = firstDay.getDay() - 1;
  if (startDow < 0) startDow = 6; // Sunday becomes index 6

  const cells: (number | null)[] = [];
  // Leading empty cells
  for (let i = 0; i < startDow; i++) cells.push(null);
  // Day numbers
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/* ─── Component ─── */
export default function Home() {
  const today = useRef(new Date());
  const todayId = toDateId(today.current);

  const [step, setStep] = useState(1);
  const [calYear, setCalYear] = useState(today.current.getFullYear());
  const [calMonth, setCalMonth] = useState(today.current.getMonth());
  const [selectedDayIds, setSelectedDayIds] = useState<string[]>([]);
  const [foodSelections, setFoodSelections] = useState<Record<string, FoodItem>>({});
  const [activeDayTab, setActiveDayTab] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [mockResponse, setMockResponse] = useState<string | null>(null);
  const actionBtnRef = useRef<HTMLDivElement>(null);
  const cardTopRef = useRef<HTMLDivElement>(null);

  const calendarCells = getCalendarDays(calYear, calMonth);

  const goNextMonth = () => {
    if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); }
    else setCalMonth(m => m + 1);
  };

  const goPrevMonth = () => {
    if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); }
    else setCalMonth(m => m - 1);
  };

  const handleDayToggle = (dayNum: number) => {
    const d = new Date(calYear, calMonth, dayNum);
    const id = toDateId(d);
    setSelectedDayIds(prev => {
      if (prev.includes(id)) {
        const updated = { ...foodSelections };
        delete updated[id];
        setFoodSelections(updated);
        return prev.filter(x => x !== id);
      }
      return [...prev, id];
    });
  };

  const isDayPast = (dayNum: number) => {
    const d = new Date(calYear, calMonth, dayNum);
    const t = today.current;
    d.setHours(0,0,0,0);
    const tc = new Date(t); tc.setHours(0,0,0,0);
    return d < tc;
  };

  const isDayToday = (dayNum: number) => {
    return calYear === today.current.getFullYear() && calMonth === today.current.getMonth() && dayNum === today.current.getDate();
  };

  const handleGoToFoodSelection = () => {
    if (selectedDayIds.length > 0) {
      const sorted = [...selectedDayIds].sort();
      setSelectedDayIds(sorted);
      setActiveDayTab(sorted[0]);
      setStep(3);
    }
  };

  const handleFoodSelect = (food: FoodItem) => {
    setFoodSelections(prev => ({ ...prev, [activeDayTab]: food }));

    setTimeout(() => {
      actionBtnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);

    const currentIndex = selectedDayIds.indexOf(activeDayTab);
    if (currentIndex < selectedDayIds.length - 1) {
      setTimeout(() => {
        setActiveDayTab(selectedDayIds[currentIndex + 1]);
        setTimeout(() => {
          cardTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }, 600);
    }
  };

  const isFoodSelectionComplete = selectedDayIds.every(id => !!foodSelections[id]);

  const handleSubmit = async () => {
    setError('');
    const selections = selectedDayIds.map(dayId => {
      const parts = dayId.split('-');
      const d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
      const food = foodSelections[dayId];
      return {
        dayName: getDayName(d),
        dateStr: formatDateStr(d),
        food: { name: food.name, icon: food.icon }
      };
    });

    try {
      setLoading(true);
      const response = await fetch('/api/send-date', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selections }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Có lỗi xảy ra khi gửi dữ liệu.');
      if (data.mock) setMockResponse(data.formattedMessage); else setMockResponse(null);
      setSuccess(true);
      triggerConfetti();
    } catch (err: any) {
      setError(err.message || 'Không thể gửi lịch hẹn. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const triggerConfetti = () => {
    const end = Date.now() + 3000;
    const frame = () => {
      confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#ff4071', '#ffd700', '#c084fc'] });
      confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#ff4071', '#ffd700', '#c084fc'] });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

  const resetPlanner = () => {
    setStep(1);
    setSelectedDayIds([]);
    setFoodSelections({});
    setActiveDayTab('');
    setSuccess(false);
    setMockResponse(null);
    setCalYear(today.current.getFullYear());
    setCalMonth(today.current.getMonth());
  };

  /* Helper to parse id back to readable label */
  const idToLabel = (id: string) => {
    const parts = id.split('-');
    const d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
    return { dayName: getDayName(d), dateStr: formatDateStr(d) };
  };

  return (
    <main className="app-container">
      {!success && (
        <div className="steps-indicator">
          <div className={`step-dot ${step === 1 ? 'active' : ''}`} />
          <div className={`step-dot ${step === 2 ? 'active' : ''}`} />
          <div className={`step-dot ${step === 3 ? 'active' : ''}`} />
          <div className={`step-dot ${step === 4 ? 'active' : ''}`} />
        </div>
      )}

      <div className="glass-card">
        {success ? (
          <div className="success-view">
            <div className="success-icon">💝</div>
            <h2>Lựa Chọn Đã Được Gửi!</h2>
            <p>Cảm ơn Uyên đã chọn nha! Lịch trình hẹn hò của chúng ta đã được gửi đến Telegram rồi nhé. 🥰</p>
            {mockResponse && (
              <div className="mockup-window">
                <div className="mockup-header">
                  <span className="mockup-dot red" />
                  <span className="mockup-dot yellow" />
                  <span className="mockup-dot green" />
                  <span className="mockup-title">telegram_preview.txt</span>
                </div>
                <div className="mockup-content" dangerouslySetInnerHTML={{ __html: mockResponse }} />
              </div>
            )}
            <button className="btn btn-secondary" style={{ marginTop: '2rem', width: '100%' }} onClick={resetPlanner}>Lên lịch lại</button>
          </div>
        ) : (
          <>
            {/* STEP 1 */}
            {step === 1 && (
              <div className="welcome-view">
                <div className="welcome-logo">💖</div>
                <h1>Dating Planner</h1>
                <div className="subtitle">Thiết Kế Buổi Hẹn Hò Của Chúng Ta</div>
                <p>Chào Uyên yêu! Anh muốn đưa Uyên đi ăn những món Uyên thích vào những ngày Uyên rảnh. Hãy nhấn bắt đầu để chọn ngày và món ăn nhé!</p>
                <button className="btn btn-primary" onClick={() => setStep(2)}>
                  Bắt đầu chọn ngày <ChevronRight size={18} style={{ marginLeft: 6 }} />
                </button>
              </div>
            )}

            {/* STEP 2: FULL MONTH CALENDAR */}
            {step === 2 && (
              <div>
                <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                  <CalendarIcon size={36} style={{ color: 'hsl(var(--primary))', marginBottom: 8 }} />
                  <h2>Chọn Ngày Uyên Rảnh</h2>
                  <div className="subtitle">Nhấn vào bất kỳ ngày nào trong năm để chọn, có thể chọn nhiều ngày</div>
                </div>

                {/* Month navigation */}
                <div className="cal-header">
                  <button className="cal-nav-btn" onClick={goPrevMonth}>
                    <ChevronLeft size={20} />
                  </button>
                  <span className="cal-month-label">{MONTH_NAMES[calMonth]} {calYear}</span>
                  <button className="cal-nav-btn" onClick={goNextMonth}>
                    <ChevronRight size={20} />
                  </button>
                </div>

                {/* Day-of-week headers */}
                <div className="cal-grid">
                  {DAY_HEADERS.map(dh => (
                    <div key={dh} className="cal-dow">{dh}</div>
                  ))}

                  {/* Day cells */}
                  {calendarCells.map((dayNum, i) => {
                    if (dayNum === null) return <div key={`e${i}`} className="cal-cell cal-empty" />;

                    const d = new Date(calYear, calMonth, dayNum);
                    const id = toDateId(d);
                    const isToday = isDayToday(dayNum);
                    const isSelected = selectedDayIds.includes(id);
                    const isSun = d.getDay() === 0;
                    const isSat = d.getDay() === 6;

                    return (
                      <button
                        key={id}
                        className={[
                          'cal-cell',
                          isToday ? 'cal-today' : '',
                          isSelected ? 'cal-selected' : '',
                          isSun ? 'cal-sun' : '',
                          isSat ? 'cal-sat' : '',
                        ].join(' ')}
                        onClick={() => handleDayToggle(dayNum)}
                      >
                        <span className="cal-num">{dayNum}</span>
                        {isSelected && <span className="cal-check"><Check size={12} /></span>}
                      </button>
                    );
                  })}
                </div>

                {/* Selected count */}
                {selectedDayIds.length > 0 && (
                  <div className="cal-selected-count">
                    Đã chọn <strong>{selectedDayIds.length}</strong> ngày
                  </div>
                )}

                <div className="btn-group">
                  <button className="btn btn-secondary" onClick={() => setStep(1)}>
                    <ChevronLeft size={18} style={{ marginRight: 6 }} /> Quay lại
                  </button>
                  <button className="btn btn-primary" disabled={selectedDayIds.length === 0} onClick={handleGoToFoodSelection}>
                    Chọn Món Ăn <ChevronRight size={18} style={{ marginLeft: 6 }} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: FOOD SELECTION */}
            {step === 3 && (
              <div ref={cardTopRef}>
                <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                  <Utensils size={36} style={{ color: 'hsl(var(--primary))', marginBottom: 8 }} />
                  <h2>Chọn Món Ăn Muốn Ăn</h2>
                  <div className="subtitle">Chọn món ngon cho từng ngày Uyên đã chọn nhé</div>
                </div>

                <div className="day-tab-bar">
                  {selectedDayIds.map(dayId => {
                    const { dayName, dateStr } = idToLabel(dayId);
                    const isChosen = !!foodSelections[dayId];
                    return (
                      <button key={dayId} className={`day-tab ${activeDayTab === dayId ? 'active' : ''}`} onClick={() => setActiveDayTab(dayId)}>
                        {dayName} ({dateStr.slice(0, 5)}) {isChosen ? '✔️' : '❓'}
                      </button>
                    );
                  })}
                </div>

                <div className="food-grid">
                  {FOODS.map(food => {
                    const isSelected = foodSelections[activeDayTab]?.id === food.id;
                    return (
                      <div key={food.id} className={`food-card ${isSelected ? 'selected' : ''}`} onClick={() => handleFoodSelect(food)}>
                        <div className="food-select-badge"><Check size={14} /></div>
                        <div className="food-img-container">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={food.image} alt={food.name} className="food-image" />
                        </div>
                        <div className="food-info">
                          <div>
                            <div className="food-title-row">
                              <span className="food-icon">{food.icon}</span>
                              <span className="food-name">{food.name}</span>
                            </div>
                            <p className="food-desc">{food.description}</p>
                          </div>
                          <div className="food-tags">
                            {food.tags.map((tag, i) => <span key={i} className="food-tag">{tag}</span>)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="btn-group" ref={actionBtnRef}>
                  <button className="btn btn-secondary" onClick={() => setStep(2)}>
                    <ChevronLeft size={18} style={{ marginRight: 6 }} /> Quay lại
                  </button>
                  <button className="btn btn-primary" disabled={!isFoodSelectionComplete} onClick={() => setStep(4)}>
                    Xem Tổng Kết <ChevronRight size={18} style={{ marginLeft: 6 }} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: SUMMARY */}
            {step === 4 && (
              <div>
                <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                  <Sparkles size={36} style={{ color: 'hsl(var(--primary))', marginBottom: 8 }} />
                  <h2>Tổng Kết Lịch Hẹn</h2>
                  <div className="subtitle">Kiểm tra lại xem đã hoàn hảo chưa nha</div>
                </div>

                <div className="summary-container">
                  {selectedDayIds.map(dayId => {
                    const { dayName, dateStr } = idToLabel(dayId);
                    const food = foodSelections[dayId];
                    return (
                      <div key={dayId} className="summary-item">
                        <div className="summary-day-info">
                          <span className="summary-day">{dayName}</span>
                          <span className="summary-date">{dateStr}</span>
                        </div>
                        <div className="summary-food-info">
                          <span className="summary-food-icon">{food?.icon}</span>
                          <span className="summary-food-name">{food?.name}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {error && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ef4444', fontSize: '0.875rem', marginBottom: '1.5rem', background: 'rgba(239,68,68,0.05)', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.15)' }}>
                    <AlertCircle size={18} /><span>{error}</span>
                  </div>
                )}

                <div className="btn-group">
                  <button className="btn btn-secondary" disabled={loading} onClick={() => setStep(3)}>
                    <ChevronLeft size={18} style={{ marginRight: 6 }} /> Quay lại
                  </button>
                  <button className="btn btn-primary" disabled={loading} onClick={handleSubmit}>
                    {loading ? (<><span className="submit-loader" />Đang gửi...</>) : (<>Gửi Lịch Hẹn <Send size={16} style={{ marginLeft: 6 }} /></>)}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
