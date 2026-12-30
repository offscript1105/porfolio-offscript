import { describe, it, expect } from 'vitest';
import { contactSchema } from '@/lib/contact-schema';
const valid={name:'Alex Morgan',email:'alex@example.com',project_type:'Website',budget:'Not sure yet',message:'We want a distinctive studio website.',trap:''};
describe('Project enquiry validation',()=>{it('accepts a complete project enquiry',()=>expect(contactSchema.safeParse(valid).success).toBe(true));it('requires a valid email',()=>expect(contactSchema.safeParse({...valid,email:'not-an-email'}).success).toBe(false));it('requires a meaningful project message',()=>expect(contactSchema.safeParse({...valid,message:'Hi'}).success).toBe(false));it('accepts only the offered project types',()=>expect(contactSchema.safeParse({...valid,project_type:'unknown'}).success).toBe(false));});
