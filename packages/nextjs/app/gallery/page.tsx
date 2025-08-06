'use client';

import { useState } from 'react';
import { ethers } from 'ethers';
import BadgeJson from '../../contracts/Badge.json';

const contractAddress = "0x8e5491348F55097b4a573965854293A26350D655";
const contractABI = BadgeJson.abi;

export default function Home() {
  const [account, setAccount] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [nftName, setNftName] = useState(""); // Új állapot az NFT nevének

  async function connectWallet() { /* ... a kód nem változik ... */ }

  async function mintNFT() {
    if (!account) return alert("Please connect your wallet first!");
    if (!nftName) return alert("Please enter a name for your NFT!"); // Ellenőrzés

    setFeedback("1/3 - Preparing metadata...");
    try {
      // API hívás a metadata generálásához (ezt hozzuk létre a következő lépésben)
      const response = await fetch('/api/mint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: nftName }),
      });
      const data = await response.json();
      const metadataUri = data.metadataUri;

      if (!metadataUri) {
        throw new Error("Could not get metadata URI");
      }

      setFeedback("2/3 - Please confirm the transaction in MetaMask...");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const badgeContract = new ethers.Contract(contractAddress, contractABI, signer);
      
      // A safeMint hívása az új, egyedi metadata URI-val
      const tx = await badgeContract.safeMint(account, metadataUri); 
      setFeedback("3/3 - Waiting for confirmation...");
      await tx.wait();
      
      setFeedback(`Success! NFT named '${nftName}' minted for ${account}`);

    } catch (error) {
      console.error(error);
      setFeedback("An error occurred during minting.");
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-4xl font-bold mb-8">Create Your Unique Badge NFT</h1>
      
      {!account ? (
        <button onClick={connectWallet} className="px-6 py-3 bg-blue-600 rounded-lg text-lg">
          Connect Wallet
        </button>
      ) : (
        <div className="text-center">
          <p className="mb-4">Connected: {account.substring(0, 6)}...{account.substring(account.length - 4)}</p>
          
          <input 
            type="text"
            value={nftName}
            onChange={(e) => setNftName(e.target.value)}
            placeholder="Enter NFT Name"
            className="px-4 py-2 mb-4 text-black rounded-md w-full"
          />

          <button onClick={mintNFT} className="px-6 py-3 bg-green-600 rounded-lg text-lg w-full">
            Mint My Unique Badge
          </button>
        </div>
      )}

      {feedback && <p className="mt-4">{feedback}</p>}
    </main>
  );
}