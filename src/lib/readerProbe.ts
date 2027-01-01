import { getDocument,PDFWorker } from 'pdfjs-dist';
import InlinePdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?worker&inline';
export interface ReaderProbeResult {pages:number;renders:number;worker:'dedicated inline';bytes:number}
export function samplePdf():Blob{
 const stream=(n:number)=>`BT /F1 18 Tf 30 200 Td (BRAINS ${n}) Tj ET\n`;const content=(n:number)=>`<< /Length ${stream(n).length} >>\nstream\n${stream(n)}endstream`;
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Resources << /Font << /F1 7 0 R >> >> /Contents 4 0 R >>',content(1),'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Resources << /Font << /F1 7 0 R >> >> /Contents 6 0 R >>',content(2),'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
 let text='%PDF-1.4\n';const offsets=[0];for(const [i,object]of objects.entries()){offsets.push(text.length);text+=`${i+1} 0 obj\n${object}\nendobj\n`;}
 const xref=text.length;text+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n${offsets.slice(1).map(n=>`${String(n).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size ${objects.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
 return new Blob([text],{type:'application/pdf'});
}
export async function probePdf(blob:Blob):Promise<ReaderProbeResult>{
 const bytes=await blob.arrayBuffer();const port=new InlinePdfWorker();const worker=new PDFWorker({port});const task=getDocument({data:new Uint8Array(bytes),worker,isEvalSupported:false,useSystemFonts:true});let renders=0;
 try{const doc=await task.promise;for(const number of [...new Set([1,doc.numPages])]){const page=await doc.getPage(number);for(const scale of [.6,1,2]){const canvas=document.createElement('canvas');const viewport=page.getViewport({scale});canvas.width=viewport.width;canvas.height=viewport.height;const context=canvas.getContext('2d');if(!context)throw new Error('Canvas غير متاح');await page.render({canvas,canvasContext:context,viewport}).promise;renders++;}}return {pages:doc.numPages,renders,worker:'dedicated inline',bytes:blob.size};}
 finally{await task.destroy();worker.destroy();port.terminate();}
}
