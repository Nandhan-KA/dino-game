// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DinoRewards {

    struct Player {
        uint256 coins;
        uint256 gems;
        uint256 shields;
        uint256 score;
        bool claimed;
    }

    mapping(address => Player) public players;

    function claimRewards() public {

        require(!players[msg.sender].claimed,"Already claimed");

        players[msg.sender].coins = 100;
        players[msg.sender].gems = 10;
        players[msg.sender].shields = 3;
        players[msg.sender].score = 0;
        players[msg.sender].claimed = true;
    }

    function getPlayer(address user) public view returns (uint256,uint256,uint256,bool) {
        Player memory p = players[user];

        return (p.coins,p.gems,p.shields,p.claimed);
    }

    function buyShieldWithCoins() public {
        require(players[msg.sender].coins >= 50,"Insufficient coins. Need 50 coins.");
        players[msg.sender].coins -= 50;
        players[msg.sender].shields += 1;
    }

    function buyShieldWithGems() public {
        require(players[msg.sender].gems >= 5, "Insufficient gems. Need 5 gems.");
        players[msg.sender].gems -= 5;
        players[msg.sender].shields += 1;
    }

    function saveScore(uint256 score) public {
        uint256 earnedCoins = score * 2;
        players[msg.sender].score = score;
        players[msg.sender].coins += earnedCoins;
    }
}