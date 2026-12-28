import { NextResponse } from 'next/server';

const ALLOWED_TOPICS = new Set([
  'SDE Internship',
  'Backend / Java Role',
  'Full-Stack & AI Role',
  'Project Collaboration',
]);

function cleanText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = cleanText(body?.name, 80);
    const email = cleanText(body?.email, 120);
    const topic = cleanText(body?.topic, 40);
    const message = typeof body?.message === 'string'
      ? body.message.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 1500)
      : '';

    const fieldErrors: Record<string, string> = {};

    if (name.length < 2) {
      fieldErrors.name = 'Please enter your name.';
    }
    if (!EMAIL_RE.test(email)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (message.length < 10) {
      fieldErrors.message = 'Please include a short message (at least 10 characters).';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { ok: false, error: 'Please check the highlighted fields.', fieldErrors },
        { status: 400 }
      );
    }

    const safeTopic = ALLOWED_TOPICS.has(topic) ? topic : 'SDE Internship';
    const subject = encodeURIComponent(`[Portfolio] ${safeTopic} — ${name}`);
    const mailBody = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nTopic: ${safeTopic}\n\n${message}`
    );

    const mailtoUrl = `mailto:shivanshmishraworks@gmail.com?subject=${subject}&body=${mailBody}`;

    return NextResponse.json({
      ok: true,
      receivedAt: new Date().toISOString(),
      name,
      topic: safeTopic,
      mailtoUrl,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Could not read your message. Please try again.' },
      { status: 400 }
    );
  }
}
