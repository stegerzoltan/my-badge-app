'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import BadgeJson from '../contracts/Badge.json';// A TE SAJÁT, KORÁBBAN TELEPÍTETT SZERZŐDÉSED CÍME
const contractAddress = "0xCA8FC91BceC69805BFbf85FcFcF939c0215fd933"; 
const contractABI = BadgeJson.abi;

interface NftMetadata {
  name: string;
  description: string;
  image: string;
}

export default function Home() {
  const [account, setAccount] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [mintedNFT, setMintedNFT] = useState<NftMetadata | null>(null);

  async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        setAccount(accounts[0]);
      } catch (error) {
        console.error("User rejected request");
      }
    } else {
      alert("Please install MetaMask!");
    }
  }

  async function fetchNFTMetadata(tokenId: number, contract: ethers.Contract) {
    try {
      const tokenURI = await contract.tokenURI(tokenId);
      // Replace ipfs:// with a public gateway
      const metadataURL = tokenURI.replace("ipfs://", "https://ipfs.io/ipfs/");
      const response = await fetch(metadataURL);
      const metadata = await response.json();
      metadata.image = metadata.image.replace("ipfs://", "https://ipfs.io/ipfs/");
      setMintedNFT(metadata);
    } catch (error) {
      console.error("Could not fetch NFT metadata:", error);
    }
  }

  async function mintNFT() {
    if (!account) return;
    setFeedback("Please confirm the transaction in MetaMask...");
    setMintedNFT(null);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const badgeContract = new ethers.Contract(contractAddress, contractABI, signer);
      
      const tx = await badgeContract.safeMint(account);
      setFeedback("Waiting for confirmation...");
      await tx.wait();
      
      setFeedback(`Success! NFT minted for ${account}`);
      // Fetch metadata for the first token (ID 0) after minting
      await fetchNFTMetadata(0, badgeContract);
    } catch (error) {
      console.error(error);
      setFeedback("An error occurred during minting.");
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-4xl font-bold mb-8">My Badge NFT Project</h1>
      
      {!account ? (
        <button onClick={connectWallet} className="px-6 py-3 bg-blue-600 rounded-lg text-lg">
          Connect Wallet
        </button>
      ) : (
        <div className="text-center">
          <p className="mb-4">Connected: {account.substring(0, 6)}...{account.substring(account.length - 4)}</p>
          <button onClick={mintNFT} className="px-6 py-3 bg-green-600 rounded-lg text-lg">
            Mint My Badge NFT
          </button>
        </div>
      )}

      {feedback && <p className="mt-4">{feedback}</p>}

      {mintedNFT && (
        <div className="mt-8 p-4 border rounded-lg">
          <h2 className="text-2xl font-bold mb-4">Your New NFT!</h2>
          <img src={mintedNFT.image} alt={mintedNFT.name} className="w-64 h-64 mx-auto" />
          <p className="text-xl mt-2">{mintedNFT.name}</p>
        </div>
      )}
    </main>
  );
}