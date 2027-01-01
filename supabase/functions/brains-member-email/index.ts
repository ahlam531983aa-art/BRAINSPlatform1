import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const OWNER_EMAIL = "ahlam531983aa@gmail.com";
const OWNER_NAME = "أحلام";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { memberName, memberEmail, memberNumber, memberType, action, language,
            memberPhone, memberSpecialization, memberEmployer, acceptLink } = await req.json();
    const isAr = language === "ar";
    const isApproved = action === "approve";
    const isWelcome = action === "welcome";

    const typeLabels: Record<string, { ar: string; en: string }> = {
      researcher: { ar: "باحث", en: "Researcher" },
      inventor: { ar: "مخترع", en: "Inventor" },
      academic: { ar: "أكاديمي", en: "Academic" },
      student: { ar: "طالب", en: "Student" },
      institutional: { ar: "مؤسسة", en: "Institutional" },
    };
    const typeLabel = typeLabels[memberType]?.[isAr ? "ar" : "en"] || memberType;
    const joinDate = new Date().toLocaleDateString(isAr ? "ar-BH" : "en-BH", { year: "numeric", month: "long", day: "numeric" });

    let subject = "";
    if (isWelcome) {
      subject = isAr ? `🎉 مرحباً بك في BRAINS - طلب عضويتك قيد المراجعة` : `🎉 Welcome to BRAINS - Membership Application Received`;
    } else if (isApproved) {
      subject = isAr ? `✅ تم قبول عضويتك في BRAINS` : `✅ Your BRAINS Membership Approved`;
    } else {
      subject = isAr ? `❌ بشأن طلب عضويتك في BRAINS` : `❌ Regarding Your BRAINS Membership Application`;
    }

    const welcomeHtml = isAr ? `
      <p style="font-size:16px;color:#1e293b;line-height:1.7">عزيزي/عزيزتي <strong>${memberName}</strong>،</p>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">شكراً لتقدمك للانضمام إلى الجمعية البحرينية للباحثين والمخترعين (BRAINS)! تم استلام طلبك بنجاح.</p>
      <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:20px;margin:20px 0;direction:rtl">
        <p style="margin:0 0 8px;font-size:14px;color:#0369a1;font-weight:700">📋 تفاصيل طلبك:</p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">🔖 رمز الطلب: <strong>${memberNumber}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">👤 نوع العضوية: <strong>${typeLabel}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">📅 تاريخ التقديم: <strong>${joinDate}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#0369a1;font-weight:600">⏱️ سيتم مراجعة طلبك خلال 3-5 أيام عمل</p>
      </div>
      <p style="font-size:15px;color:#1e293b;font-weight:700;margin:16px 0 8px">🎁 ما ستستفيد منه كعضو في BRAINS:</p>
      <ul style="padding-right:20px;color:#1e293b;font-size:14px;line-height:2">
        <li>🏛️ الوصول لأكبر شبكة بحثية في البحرين</li>
        <li>🎓 حضور الدورات والفعاليات العلمية الحصرية</li>
        <li>🤖 استخدام أدوات الذكاء الاصطناعي المتقدمة</li>
        <li>🏆 المشاركة في الجوائز والمسابقات العلمية</li>
        <li>📖 الوصول الكامل للمكتبة الرقمية (2800+ مصدر)</li>
        <li>💳 بطاقة عضوية رقمية مع QR code</li>
      </ul>
      <div style="background:#fffbeb;border:1px solid #fef08a;border-radius:8px;padding:12px 16px;margin:16px 0;direction:rtl">
        <p style="margin:0;font-size:13px;color:#854d0e">⭐ <strong>دورة قادمة:</strong> AI Research Bootcamp 2026 (19-23 يوليو) - مجاني للأعضاء الجدد!</p>
      </div>
    ` : `
      <p style="font-size:16px;color:#1e293b;line-height:1.7">Dear <strong>${memberName}</strong>,</p>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">Thank you for applying to join BRAINS! Your application has been received successfully.</p>
      <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:20px;margin:20px 0">
        <p style="margin:0 0 8px;font-size:14px;color:#0369a1;font-weight:700">📋 Application Details:</p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">🔖 Reference Code: <strong>${memberNumber}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">👤 Membership Type: <strong>${typeLabel}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">📅 Applied On: <strong>${joinDate}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#0369a1;font-weight:600">⏱️ Review within 3-5 business days</p>
      </div>
      <p style="font-size:15px;color:#1e293b;font-weight:700;margin:16px 0 8px">🎁 BRAINS Member Benefits:</p>
      <ul style="padding-left:20px;color:#1e293b;font-size:14px;line-height:2">
        <li>🏛️ Access to Bahrain's largest research network</li>
        <li>🎓 Exclusive scientific events and courses</li>
        <li>🤖 Advanced AI tools for research</li>
        <li>🏆 Scientific awards and competitions</li>
        <li>📖 Full digital library access (2800+ resources)</li>
        <li>💳 Digital membership card with QR code</li>
      </ul>
      <div style="background:#fffbeb;border:1px solid #fef08a;border-radius:8px;padding:12px 16px;margin:16px 0">
        <p style="margin:0;font-size:13px;color:#854d0e">⭐ <strong>Upcoming:</strong> AI Research Bootcamp 2026 (Jul 19-23) - Free for new members!</p>
      </div>
    `;

    const approveHtml = isAr ? `
      <p style="font-size:16px;color:#1e293b;line-height:1.7">عزيزي/عزيزتي <strong>${memberName}</strong>،</p>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">يسعدنا إبلاغك بأنه <strong style="color:#10b981">تم قبول طلب عضويتك</strong> في BRAINS!</p>
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;margin:20px 0;direction:rtl">
        <p style="margin:0 0 8px;font-size:14px;color:#166534;font-weight:700">تفاصيل عضويتك:</p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">🪪 رقم العضوية: <strong>${memberNumber}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">👤 نوع العضوية: <strong>${typeLabel}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">📅 تاريخ الانضمام: <strong>${joinDate}</strong></p>
      </div>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">يمكنك الآن تسجيل الدخول وتحميل بطاقتك الرقمية والاستمتاع بجميع مزايا BRAINS.</p>
      <div style="text-align:center;margin:24px 0">
        <a href="https://brains-bh.org/login" style="display:inline-block;background:linear-gradient(135deg,#1B6CB5,#0694A2);color:white;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:15px">🚀 تسجيل الدخول الآن</a>
      </div>
    ` : `
      <p style="font-size:16px;color:#1e293b;line-height:1.7">Dear <strong>${memberName}</strong>,</p>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">We are pleased to inform you that your BRAINS membership has been <strong style="color:#10b981">approved</strong>!</p>
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;margin:20px 0">
        <p style="margin:0 0 8px;font-size:14px;color:#166534;font-weight:700">Your Membership Details:</p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">🪪 Membership No.: <strong>${memberNumber}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">👤 Type: <strong>${typeLabel}</strong></p>
        <p style="margin:4px 0;font-size:14px;color:#1e293b">📅 Join Date: <strong>${joinDate}</strong></p>
      </div>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">You can now sign in and download your digital card to enjoy all BRAINS benefits.</p>
      <div style="text-align:center;margin:24px 0">
        <a href="https://brains-bh.org/login" style="display:inline-block;background:linear-gradient(135deg,#1B6CB5,#0694A2);color:white;text-decoration:none;padding:14px 32px;border-radius:12px;font-weight:700;font-size:15px">🚀 Sign In Now</a>
      </div>
    `;

    const rejectHtml = isAr ? `
      <p style="font-size:16px;color:#1e293b;line-height:1.7">عزيزي/عزيزتي <strong>${memberName}</strong>،</p>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">شكراً لتقدمك للانضمام إلى BRAINS. بعد مراجعة طلبك، نأسف لإبلاغك بأنه <strong style="color:#ef4444">لم يتم قبول الطلب</strong> في الوقت الحالي.</p>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">يمكنك التقدم مجدداً مستقبلاً أو التواصل معنا لمزيد من المعلومات على BRAINS@youth.bh</p>
    ` : `
      <p style="font-size:16px;color:#1e293b;line-height:1.7">Dear <strong>${memberName}</strong>,</p>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">Thank you for applying to BRAINS. After reviewing your application, we regret to inform you that it was <strong style="color:#ef4444">not approved</strong> at this time.</p>
      <p style="font-size:16px;color:#1e293b;line-height:1.7">You are welcome to reapply in the future or contact us at BRAINS@youth.bh</p>
    `;

    const bodyContent = isWelcome ? welcomeHtml : isApproved ? approveHtml : rejectHtml;
    const icon = isWelcome ? "🎉" : isApproved ? "✅" : "❌";
    const dir = isAr ? "rtl" : "ltr";

    const htmlBody = `<!DOCTYPE html>
<html dir="${dir}" lang="${language || "ar"}">
<head><meta charset="UTF-8"/><title>${subject}</title></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">
  <tr><td style="background:linear-gradient(135deg,#1B6CB5,#0694A2);padding:24px 32px;text-align:center">
    <p style="margin:0;font-size:22px;font-weight:900;color:white;letter-spacing:2px">BRAINS</p>
    <p style="margin:4px 0 0;font-size:11px;color:rgba(255,255,255,0.8)">${isAr ? "الجمعية البحرينية للباحثين والمخترعين" : "Bahrain Researchers And Inventors Society"}</p>
  </td></tr>
  <tr><td style="padding:32px;direction:${dir};text-align:${isAr ? "right" : "left"}">
    <div style="width:64px;height:64px;background:${isWelcome ? "#dbeafe" : isApproved ? "#dcfce7" : "#fee2e2"};border-radius:50%;margin:0 auto 20px;font-size:28px;text-align:center;line-height:64px">${icon}</div>
    <h1 style="font-size:18px;font-weight:800;color:#1e293b;text-align:center;margin:0 0 24px">${subject}</h1>
    ${bodyContent}
    <div style="margin-top:28px;padding-top:20px;border-top:1px solid #e2e8f0;text-align:center">
      <p style="margin:0;font-size:12px;color:#94a3b8">BRAINS-BH.ORG | BRAINS@youth.bh | +973 39611193</p>
      <p style="margin:4px 0 0;font-size:11px;color:#cbd5e1">${isAr ? "مملكة البحرين" : "Kingdom of Bahrain"}</p>
    </div>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

    console.log(`[Member Email] Action: ${action}, To: ${memberEmail}, Subject: ${subject}`);

    // ── Also notify platform owner for new membership requests ──
    if (isWelcome) {
      const ownerSubject = `🔔 طلب عضوية جديد في BRAINS | New Membership Request`;
      const ownerHtml = `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head><meta charset="UTF-8"/><title>${ownerSubject}</title></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">
  <tr><td style="background:linear-gradient(135deg,#1B6CB5,#0694A2);padding:24px 32px;text-align:center">
    <p style="margin:0;font-size:22px;font-weight:900;color:white;letter-spacing:2px">BRAINS</p>
    <p style="margin:4px 0 0;font-size:11px;color:rgba(255,255,255,0.8)">الجمعية البحرينية للباحثين والمخترعين</p>
  </td></tr>
  <tr><td style="padding:32px;direction:rtl;text-align:right">
    <div style="width:64px;height:64px;background:#dbeafe;border-radius:50%;margin:0 auto 20px;font-size:28px;text-align:center;line-height:64px">🔔</div>
    <h1 style="font-size:18px;font-weight:800;color:#1e293b;text-align:center;margin:0 0 24px">طلب عضوية جديد بانتظار موافقتك</h1>
    <p style="font-size:16px;color:#1e293b;line-height:1.7">عزيزتي <strong>${OWNER_NAME}</strong>،</p>
    <p style="font-size:16px;color:#1e293b;line-height:1.7">تقدم عضو جديد للانضمام إلى منصة BRAINS، إليك التفاصيل:</p>
    <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:20px;margin:20px 0;direction:rtl">
      <p style="margin:0 0 12px;font-size:14px;color:#0369a1;font-weight:700">📋 بيانات المتقدم:</p>
      <p style="margin:6px 0;font-size:14px;color:#1e293b">👤 الاسم: <strong>${memberName}</strong></p>
      <p style="margin:6px 0;font-size:14px;color:#1e293b">📧 البريد الإلكتروني: <strong>${memberEmail}</strong></p>
      ${memberPhone ? `<p style="margin:6px 0;font-size:14px;color:#1e293b">📱 الهاتف: <strong>${memberPhone}</strong></p>` : ''}
      <p style="margin:6px 0;font-size:14px;color:#1e293b">🎫 نوع العضوية المطلوبة: <strong>${typeLabel}</strong></p>
      ${memberSpecialization ? `<p style="margin:6px 0;font-size:14px;color:#1e293b">🔬 التخصص: <strong>${memberSpecialization}</strong></p>` : ''}
      ${memberEmployer ? `<p style="margin:6px 0;font-size:14px;color:#1e293b">🏢 جهة العمل: <strong>${memberEmployer}</strong></p>` : ''}
      <p style="margin:6px 0;font-size:14px;color:#1e293b">🔖 رمز الطلب: <strong style="font-family:monospace">${memberNumber}</strong></p>
      <p style="margin:6px 0;font-size:14px;color:#1e293b">📅 تاريخ التقديم: <strong>${joinDate}</strong></p>
    </div>
    <div style="text-align:center;margin:24px 0;display:flex;gap:12px;justify-content:center">
      <a href="${acceptLink || 'https://brains-bh.org/members'}" style="display:inline-block;background:linear-gradient(135deg,#10b981,#059669);color:white;text-decoration:none;padding:14px 28px;border-radius:12px;font-weight:700;font-size:14px">✅ قبول العضوية</a>
      <a href="${acceptLink || 'https://brains-bh.org/members'}" style="display:inline-block;background:linear-gradient(135deg,#1B6CB5,#0694A2);color:white;text-decoration:none;padding:14px 28px;border-radius:12px;font-weight:700;font-size:14px">👁️ مراجعة الطلب</a>
    </div>
    <div style="margin-top:28px;padding-top:20px;border-top:1px solid #e2e8f0;text-align:center">
      <p style="margin:0;font-size:12px;color:#94a3b8">BRAINS-BH.ORG | BRAINS@youth.bh | +973 39611193</p>
    </div>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
      console.log(`[Owner Notification] New membership from ${memberName} → ${OWNER_EMAIL}`);
    }

    return new Response(JSON.stringify({
      success: true,
      subject,
      preview: htmlBody,
      recipient: memberEmail,
      memberName,
      memberNumber,
      action,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("[Member Email Error]", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
