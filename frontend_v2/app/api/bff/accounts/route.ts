export function GET(){ return Response.json({success:false,message:"Tidak tersedia."},{status:404,headers:{"Cache-Control":"private, no-store"}}); }
export const POST=GET;
