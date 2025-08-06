'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

export const ConnectButton = () => {
  const [account, setAccount] = useState<string | null>(null);

  // This effect runs when the component loads to check if already connected
  useEffect(() => {
    const checkConnection = async () => {
      if (window.ethereum) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            setAccount(accounts[0].address);
          }
        } catch (error) {
          console.error("Error checking for wallet connection", error);
        }
      }
    };
    checkConnection();
  }, []);

  const connectWallet = async () => {
    if (window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        // Request account access
        const accounts = await provider.send('eth_requestAccounts', []);
        setAccount(accounts[0]);
      } catch (error) {
        console.error("User rejected the request.");
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

  if (account) {
    return (
      <div className="px-2 flex justify-end items-center">
        <span className="text-sm bg-blue-900 text-white font-semibold py-1 px-3 rounded-md shadow-md">
          {account.substring(0, 6)}...{account.substring(account.length - 4)}
        </span>
      </div>
    );
  }

  return (
    <button className="btn btn-primary btn-sm" onClick={connectWallet} type="button">
      Connect Wallet
    </button>
  );
};