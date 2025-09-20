import Navbar from "./Navbar";
import NFTTile from "./NFTTile";
import MarketplaceJSON from "../Marketplace.json";
import axios from "axios";
import { useState } from "react";
import { GetIpfsUrlFromPinata } from "../utils";

export default function Marketplace() {
const sampleData = [
    {
        "name": "NFT#1",
        "description": "Alchemy's First NFT",
        "website":"http://axieinfinity.io",
        "image":"https://gateway.pinata.cloud/ipfs/QmTsRJX7r5gyubjkdmzFrKQhHv74p5wT9LdeF1m3RTqrE5",
        "price":"0.03ETH",
        "currentlySelling":"True",
        "address":"0xe81Bf5A757CB4f7F82a2F23b1e59bE45c33c5b13",
    },
    {
        "name": "NFT#2",
        "description": "Alchemy's Second NFT",
        "website":"http://axieinfinity.io",
        "image":"https://gateway.pinata.cloud/ipfs/QmdhoL9K8my2vi3fej97foiqGmJ389SMs55oC5EdkrxF2M",
        "price":"0.03ETH",
        "currentlySelling":"True",
        "address":"0xe81Bf5A757C4f7F82a2F23b1e59bE45c33c5b13",
    },
    {
        "name": "NFT#3",
        "description": "Alchemy's Third NFT",
        "website":"http://axieinfinity.io",
        "image":"https://gateway.pinata.cloud/ipfs/QmTsRJX7r5gyubjkdmzFrKQhHv74p5wT9LdeF1m3RTqrE5",
        "price":"0.03ETH",
        "currentlySelling":"True",
        "address":"0xe81Bf5A757C4f7F82a2F23b1e59bE45c33c5b13",
    },
];
const [data, updateData] = useState(sampleData);
const [dataFetched, updateFetched] = useState(false);

// async function getAllNFTs() {
//     const ethers = require("ethers");
//     //After adding your Hardhat network to your metamask, this code will get providers and signers
//     const provider = new ethers.providers.Web3Provider(window.ethereum);
//     const signer = provider.getSigner();
//     //Pull the deployed contract instance
//     let contract = new ethers.Contract(MarketplaceJSON.address, MarketplaceJSON.abi, signer)
//     //create an NFT Token
//     let transaction = await contract.getAllNFTs()

//     // Fetch all the details of every NFT from the contract and display
//     const items = await Promise.all(transaction.map(async i => {
//         var tokenURI = await contract.tokenURI(i.tokenId);
//         console.log("getting this tokenUri", tokenURI);
//         tokenURI = GetIpfsUrlFromPinata(tokenURI);
//         console.log("tokenURI after conversion:", tokenURI);
//         let meta = await axios.get(tokenURI);
//         meta = meta.data;

//         let price = ethers.utils.formatUnits(i.price.toString(), 'ether');
//         let item = {
//             price,
//             tokenId: i.tokenId.toNumber(),
//             seller: i.seller,
//             owner: i.owner,
//             image: meta.image,
//             name: meta.name,
//             description: meta.description,
//         }
//         return item;
//     }))

//     updateFetched(true);
//     updateData(items);

// }

async function getAllNFTs() {
    try {
        const ethers = require("ethers");
        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        let contract = new ethers.Contract(MarketplaceJSON.address, MarketplaceJSON.abi, signer);
        let transaction = await contract.getAllNFTs();

        console.log("Total NFTs found:", transaction.length);

        const items = await Promise.all(transaction.map(async (i, index) => {
            try {
                console.log(`\n=== Processing Token ${i.tokenId.toString()} ===`);
                
                // Check if token exists first
                const tokenExists = await contract.ownerOf(i.tokenId).catch(() => null);
                if (!tokenExists) {
                    console.log(`Token ${i.tokenId.toString()} doesn't exist`);
                    return null;
                }
                
                var tokenURI = await contract.tokenURI(i.tokenId);
                console.log(`Raw tokenURI for token ${i.tokenId.toString()}:`, JSON.stringify(tokenURI));
                console.log(`TokenURI type:`, typeof tokenURI);
                console.log(`TokenURI length:`, tokenURI ? tokenURI.length : 'null/undefined');
                
                if (!tokenURI || tokenURI.trim() === '') {
                    console.error(`Empty or invalid tokenURI for token ${i.tokenId.toString()}`);
                    return null;
                }
                
                const originalURI = tokenURI;
                tokenURI = GetIpfsUrlFromPinata(tokenURI);
                console.log(`Original: ${originalURI}`);
                console.log(`Converted: ${tokenURI}`);
                
                if (!tokenURI || tokenURI === 'https://ipfs.io/ipfs/') {
                    console.error(`Invalid converted URI for token ${i.tokenId.toString()}`);
                    return null;
                }
                
                let meta = await axios.get(tokenURI, { 
                    timeout: 10000,
                    headers: {
                        'Accept': 'application/json'
                    }
                });
                meta = meta.data;

                let price = ethers.utils.formatUnits(i.price.toString(), 'ether');
                let item = {
                    price,
                    tokenId: i.tokenId.toNumber(),
                    seller: i.seller,
                    owner: i.owner,
                    image: meta.image,
                    name: meta.name,
                    description: meta.description,
                }
                return item;
            } catch (error) {
                console.error(`Error processing token ${i.tokenId?.toString() || index}:`, error.message);
                return null;
            }
        }));

        const validItems = items.filter(item => item !== null);
        console.log(`Successfully processed ${validItems.length} out of ${transaction.length} NFTs`);
        
        updateFetched(true);
        updateData(validItems);
        
    } catch (error) {
        console.error("Error in getAllNFTs:", error);
        updateFetched(true);
    }
}

if(!dataFetched)
    getAllNFTs();

return (
    <div>
        <Navbar></Navbar>
        <div className="flex flex-col place-items-center mt-20">
            <div className="md:text-xl font-bold text-white">
                Top NFTs
            </div>
            <div className="flex mt-5 justify-between flex-wrap max-w-screen-xl text-center">
                {data.map((value, index) => {
                    return <NFTTile data={value} key={index}></NFTTile>;
                })}
            </div>
        </div>            
    </div>
);

}