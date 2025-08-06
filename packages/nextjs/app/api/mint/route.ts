import { NextResponse } from 'next/server';
import { PinataFDK } from "pinata-fdk";

// A kulcsot most már biztonságosan az environment változóból olvassuk
const pinata = new PinataFDK({
    pinata_jwt: process.env.PINATA_JWT_KEY, 
    pinata_gateway: "",
});

export async function POST(req: Request) {
    try {
        const { name } = await req.json();
        if (!name) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        // 1. Dinamikus SVG kép generálása
        const svg = `<svg width="500" height="500" xmlns="http://www.w.org/2000/svg"><rect width="100%" height="100%" fill="#2d3748" /><text x="50%" y="50%" font-family="Arial" font-size="40" fill="white" text-anchor="middle" dominant-baseline="middle">${name}</text></svg>`;
        
        // 2. SVG feltöltése IPFS-re Blob-ként (Buffer helyett)
        const svgBlob = new Blob([svg], { type: 'image/svg+xml' });
        const imageUri = await pinata.pinFileToIPFS(svgBlob, `${name.replace(/\s/g, '-')}.svg`);

        // 3. Metadata JSON létrehozása és feltöltése
        const metadata = {
            name: name,
            description: "A unique badge created with a custom name.",
            image: imageUri,
        };
        const metadataUri = await pinata.pinJSONToIPFS(metadata);

        return NextResponse.json({ metadataUri });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to create metadata' }, { status: 500 });
    }
}