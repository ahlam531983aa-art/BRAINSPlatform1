import { z } from 'zod';
export const memberEditorSchema=z.object({
 name_ar:z.string().trim().min(2,'الاسم العربي مطلوب').max(160),name_en:z.string().max(160),email:z.string().trim().email('أدخل بريدًا صحيحًا'),phone:z.string().max(40),membership_type:z.string().min(1,'اختر نوع العضوية المعتمد'),specialization:z.string().max(240),public_bio:z.string().max(4000),avatar_url:z.string().refine(v=>!v||/^https:\/\//.test(v),'أدخل رابط HTTPS'),public_consent:z.boolean(),user_id:z.string(),expiry_date:z.string(),membership_number:z.string().max(80),create_account:z.boolean(),password:z.string().max(128),confirmPassword:z.string()
}).superRefine((v,ctx)=>{if(!v.create_account)return;if(v.password.length<6)ctx.addIssue({code:'custom',path:['password'],message:'كلمة المرور 6 أحرف على الأقل'});if(v.password!==v.confirmPassword)ctx.addIssue({code:'custom',path:['confirmPassword'],message:'كلمتا المرور غير متطابقتين'});});
export type MemberEditorValues=z.infer<typeof memberEditorSchema>;
