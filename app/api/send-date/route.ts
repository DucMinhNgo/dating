import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { selections } = body;

    if (!selections || !Array.isArray(selections) || selections.length === 0) {
      return NextResponse.json(
        { error: 'Chưa chọn ngày và món ăn nào.' },
        { status: 400 }
      );
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    // Format selection message
    let messageText = `💖 <b>LỊCH Dating MỚI CỦA CHÚNG TA</b> 💖\n`;
    messageText += `━━━━━━━━━━━━━━━━━━━━\n\n`;

    selections.forEach((item: { dayName: string; dateStr: string; food: { name: string; icon: string } }) => {
      messageText += `📅 <b>${item.dayName} (${item.dateStr})</b>\n`;
      messageText += `👉 Chọn món: ${item.food.icon} <b>${item.food.name}</b>\n\n`;
    });

    messageText += `━━━━━━━━━━━━━━━━━━━━\n`;
    messageText += `💌 <i>Chúc hai Uyên iu dấu có một buổi Dating thật ngọt ngào!</i>`;

    // Check if configuration is missing
    if (!token || !chatId) {
      console.log('Telegram credentials missing. Sending mock response.');
      return NextResponse.json({
        success: true,
        mock: true,
        message: 'Telegram credentials missing, operating in mock mode.',
        formattedMessage: messageText,
      });
    }

    const telegramUrl = `https://api.telegram.org/bot${token}/sendMessage`;
    const response = await fetch(telegramUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: messageText,
        parse_mode: 'HTML',
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      console.error('Telegram API error:', data);
      return NextResponse.json(
        { error: data.description || 'Không thể gửi tin nhắn qua Telegram.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, mock: false });
  } catch (error: any) {
    console.error('Error in send-date API:', error);
    return NextResponse.json(
      { error: error.message || 'Đã xảy ra lỗi hệ thống.' },
      { status: 500 }
    );
  }
}
