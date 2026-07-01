'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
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

interface DayItem {
  id: string;
  dayName: string;
  dateStr: string;
  jsDate: Date;
}

interface FoodItem {
  id: string;
  name: string;
  icon: string;
  image: string;
  description: string;
  tags: string[];
}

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
    description: 'Nồi lẩu Thái chua cay sôi sùng sục đầy ắp hải sản và bò Mỹ, ăn kèm các loại nấm và rau tươi, cực kỳ ấm cúng.',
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
    description: 'Thưởng thức hải sản tươi sống lộng gió sông mát mẻ, không khí nhộn nhịp, chill chill cực kỳ dân dã và thoải mái.',
    tags: ['Bờ Kè', 'Lộng Gió', 'Hải Sản']
  },
  {
    id: 'steamed',
    name: 'Đồ Hấp Thanh Đạm',
    icon: '🥟',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80',
    description: 'Thưởng thức các món hấp thanh mát, tốt cho sức khỏe như dimsum nóng hổi, hải sản hấp thủy nhiệt giữ trọn vị ngọt tự nhiên.',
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

export default function Home() {
  const [step, setStep] = useState<number>(1);
  const [days, setDays] = useState<DayItem[]>([]);
  const [selectedDayIds, setSelectedDayIds] = useState<string[]>([]);
  const [foodSelections, setFoodSelections] = useState<Record<string, FoodItem>>({});
  const [activeDayTab, setActiveDayTab] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);
  const [mockResponse, setMockResponse] = useState<string | null>(null);
  const actionBtnRef = useRef<HTMLDivElement>(null);
  const cardTopRef = useRef<HTMLDivElement>(null);

  // Generate next 7 days starting today
  useEffect(() => {
    const nextDays: DayItem[] = [];
    const dayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const dayOfWeek = d.getDay();
      const dateNum = d.getDate();
      const monthNum = d.getMonth() + 1;
      const formattedDate = `${dateNum < 10 ? '0' + dateNum : dateNum}/${monthNum < 10 ? '0' + monthNum : monthNum}`;
      
      nextDays.push({
        id: d.toISOString().split('T')[0],
        dayName: i === 0 ? 'Hôm nay' : dayNames[dayOfWeek],
        dateStr: formattedDate,
        jsDate: d
      });
    }
    setDays(nextDays);
  }, []);

  // Handle day card click selection
  const handleDaySelect = (dayId: string) => {
    setSelectedDayIds(prev => {
      if (prev.includes(dayId)) {
        const filtered = prev.filter(id => id !== dayId);
        // Clean up food selection if day is unselected
        const updatedFood = { ...foodSelections };
        delete updatedFood[dayId];
        setFoodSelections(updatedFood);
        return filtered;
      } else {
        return [...prev, dayId];
      }
    });
  };

  // Move from Step 2 to Step 3
  const handleGoToFoodSelection = () => {
    if (selectedDayIds.length > 0) {
      // Sort selected days in chronological order
      const sortedIds = [...selectedDayIds].sort((a, b) => a.localeCompare(b));
      setSelectedDayIds(sortedIds);
      setActiveDayTab(sortedIds[0]);
      setStep(3);
    }
  };

  // Handle food selection for active day tab
  const handleFoodSelect = (food: FoodItem) => {
    setFoodSelections(prev => ({
      ...prev,
      [activeDayTab]: food
    }));

    // Scroll down to the action buttons smoothly after selection
    setTimeout(() => {
      actionBtnRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);

    // Auto-advance tab to next day if available
    const currentIndex = selectedDayIds.indexOf(activeDayTab);
    if (currentIndex < selectedDayIds.length - 1) {
      setTimeout(() => {
        setActiveDayTab(selectedDayIds[currentIndex + 1]);
        // Scroll back to top of card when switching tab
        setTimeout(() => {
          cardTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }, 600);
    }
  };

  // Check if all selected days have a food chosen
  const isFoodSelectionComplete = selectedDayIds.every(id => !!foodSelections[id]);

  // Submit choices to Telegram
  const handleSubmit = async () => {
    setLoading(false);
    setError('');
    
    // Format selections
    const selections = selectedDayIds.map(dayId => {
      const day = days.find(d => d.id === dayId);
      const food = foodSelections[dayId];
      return {
        dayName: day?.dayName || '',
        dateStr: day?.dateStr || '',
        food: {
          name: food.name,
          icon: food.icon
        }
      };
    });

    try {
      setLoading(true);
      const response = await fetch('/api/send-date', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ selections }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Có lỗi xảy ra khi gửi dữ liệu.');
      }

      if (data.mock) {
        setMockResponse(data.formattedMessage);
      } else {
        setMockResponse(null);
      }

      setSuccess(true);
      triggerConfetti();
    } catch (err: any) {
      setError(err.message || 'Không thể gửi lịch hẹn. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#ff4071', '#ffd700', '#c084fc']
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#ff4071', '#ffd700', '#c084fc']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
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
  };

  return (
    <main className="app-container">
      {/* Step Dots Indicators */}
      {!success && (
        <div className="steps-indicator">
          <div className={`step-dot ${step === 1 ? 'active' : ''}`} />
          <div className={`step-dot ${step === 2 ? 'active' : ''}`} />
          <div className={`step-dot ${step === 3 ? 'active' : ''}`} />
          <div className={`step-dot ${step === 4 ? 'active' : ''}`} />
        </div>
      )}

      <div className="glass-card">
        {/* SUCCESS VIEW */}
        {success ? (
          <div className="success-view">
            <div className="success-icon">💝</div>
            <h2>Lựa Chọn Đã Được Gửi!</h2>
            <p>
              Cảm ơn Uyên đã chọn nha! Lịch trình Dating siêu ngon lành của chúng ta đã được gửi trực tiếp đến Telegram rồi nhé. 🥰
            </p>
            
            {mockResponse && (
              <div className="mockup-window">
                <div className="mockup-header">
                  <span className="mockup-dot red"></span>
                  <span className="mockup-dot yellow"></span>
                  <span className="mockup-dot green"></span>
                  <span className="mockup-title">telegram_preview.txt</span>
                </div>
                <div className="mockup-content" dangerouslySetInnerHTML={{ __html: mockResponse }} />
              </div>
            )}

            <button className="btn btn-secondary" style={{ marginTop: '2rem' }} onClick={resetPlanner}>
              Lên lịch lại
            </button>
          </div>
        ) : (
          <>
            {/* STEP 1: WELCOME SCREEN */}
            {step === 1 && (
              <div className="welcome-view">
                <div className="welcome-logo">💖</div>
                <h1>Dating Planner</h1>
                <div className="subtitle">Thiết Kế Buổi Dating Của Chúng Ta</div>
                <p>
                  Chào Uyên iu! Tuần này  tớ muốn đưa Uyên đi ăn những món Uyên thích vào những ngày Uyên rảnh. 
                  Hãy nhấn nút bắt đầu để chọn ngày và món ăn muốn ăn nhé!
                </p>
                <button className="btn btn-primary" onClick={() => setStep(2)}>
                  Bắt đầu chọn ngày <ChevronRight size={18} style={{ marginLeft: 6 }} />
                </button>
              </div>
            )}

            {/* STEP 2: DAY SELECTION */}
            {step === 2 && (
              <div className="welcome-view">
                <div className="welcome-logo" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                  <CalendarIcon size={40} style={{ color: 'hsl(var(--primary))' }} />
                </div>
                <h2>Chọn Ngày Uyên Rảnh</h2>
                <div className="subtitle">Uyên có thể chọn nhiều ngày trong tuần nha</div>
                
                <div className="calendar-grid">
                  {days.map((day) => {
                    const isSelected = selectedDayIds.includes(day.id);
                    return (
                      <div 
                        key={day.id} 
                        className={`day-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleDaySelect(day.id)}
                      >
                        <div className="select-indicator">
                          <Check size={16} />
                        </div>
                        <div className="day-name">{day.dayName}</div>
                        <div className="day-date">{day.dateStr}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="btn-group">
                  <button className="btn btn-secondary" onClick={() => setStep(1)}>
                    <ChevronLeft size={18} style={{ marginRight: 6 }} /> Quay lại
                  </button>
                  <button 
                    className="btn btn-primary" 
                    disabled={selectedDayIds.length === 0}
                    onClick={handleGoToFoodSelection}
                  >
                    Chọn Món Ăn <ChevronRight size={18} style={{ marginLeft: 6 }} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: FOOD SELECTION */}
            {step === 3 && (
              <div ref={cardTopRef}>
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                  <div className="welcome-logo" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                    <Utensils size={40} style={{ color: 'hsl(var(--primary))' }} />
                  </div>
                  <h2>Chọn Món Ăn Muốn Ăn</h2>
                  <div className="subtitle">Chọn món ngon cho từng ngày Uyên đã chọn nhé</div>
                </div>

                {/* Day Tabs */}
                <div className="day-tab-bar">
                  {selectedDayIds.map(dayId => {
                    const day = days.find(d => d.id === dayId);
                    const isChosen = !!foodSelections[dayId];
                    return (
                      <button
                        key={dayId}
                        className={`day-tab ${activeDayTab === dayId ? 'active' : ''}`}
                        onClick={() => setActiveDayTab(dayId)}
                      >
                        {day?.dayName} {isChosen ? '✔️' : '❓'}
                      </button>
                    );
                  })}
                </div>

                {/* Food Cards List */}
                <div className="food-grid">
                  {FOODS.map(food => {
                    const isSelected = foodSelections[activeDayTab]?.id === food.id;
                    return (
                      <div
                        key={food.id}
                        className={`food-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleFoodSelect(food)}
                      >
                        <div className="food-select-badge">
                          <Check size={16} />
                        </div>
                        <div className="food-img-container">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            src={food.image} 
                            alt={food.name} 
                            className="food-image"
                          />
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
                            {food.tags.map((tag, i) => (
                              <span key={i} className="food-tag">{tag}</span>
                            ))}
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
                  <button 
                    className="btn btn-primary" 
                    disabled={!isFoodSelectionComplete}
                    onClick={() => setStep(4)}
                  >
                    Xem Tổng Kết <ChevronRight size={18} style={{ marginLeft: 6 }} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: SUMMARY & CONFIRM */}
            {step === 4 && (
              <div>
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                  <div className="welcome-logo" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                    <Sparkles size={40} style={{ color: 'hsl(var(--primary))' }} />
                  </div>
                  <h2>Tổng Kết Lịch Hẹn</h2>
                  <div className="subtitle">Kiểm tra lại xem đã hoàn hảo chưa nha</div>
                </div>

                <div className="summary-container">
                  {selectedDayIds.map(dayId => {
                    const day = days.find(d => d.id === dayId);
                    const food = foodSelections[dayId];
                    return (
                      <div key={dayId} className="summary-item">
                        <div className="summary-day-info">
                          <span className="summary-day">{day?.dayName}</span>
                          <span className="summary-date">{day?.dateStr}</span>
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
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem', 
                    color: '#ef4444', 
                    fontSize: '0.875rem', 
                    marginBottom: '1.5rem',
                    background: 'rgba(239, 68, 68, 0.05)',
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    border: '1px solid rgba(239, 68, 68, 0.15)'
                  }}>
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="btn-group">
                  <button className="btn btn-secondary" disabled={loading} onClick={() => setStep(3)}>
                    <ChevronLeft size={18} style={{ marginRight: 6 }} /> Quay lại
                  </button>
                  <button 
                    className="btn btn-primary" 
                    disabled={loading}
                    onClick={handleSubmit}
                  >
                    {loading ? (
                      <>
                        <span className="submit-loader"></span>
                        Đang gửi...
                      </>
                    ) : (
                      <>
                        Gửi Lịch Hẹn <Send size={16} style={{ marginLeft: 6 }} />
                      </>
                    )}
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
