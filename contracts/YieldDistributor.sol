// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title YieldDistributor
 * @notice 用于汇集并分配质押收益的辅助合约。
 *         用户可通过 EIP-7702 将账户临时委托给本合约以获得 Gas 补贴。
 */
interface IERC3009 {
    function transferWithAuthorization(
        address from, address to, uint256 value,
        uint256 validAfter, uint256 validBefore,
        bytes32 nonce, uint8 v, bytes32 r, bytes32 s
    ) external;
}

contract YieldDistributor {
    // 将 settleToken 的多个参数打包为一个结构体，避免栈溢出
    struct Authorization {
        address token;
        uint256 amount;
        uint256 validAfter;
        uint256 validBefore;
        bytes32 nonce;
        uint8 v;
        bytes32 r;
        bytes32 s;
    }

    event RewardsClaimed(address indexed user, uint256 amount);
    event TokenRescued(address indexed token, address indexed to, uint256 amount);

    // --- 内部函数 ---
    function _claimRewards(address payable to) internal {
        uint256 rewards = address(this).balance;
        require(rewards > 0, "No rewards");
        (bool ok, ) = to.call{value: rewards}("");
        require(ok, "ETH send failed");
        emit RewardsClaimed(to, rewards);
    }

    function _settleToken(
        address token,
        address to,
        uint256 amount,
        uint256 validAfter,
        uint256 validBefore,
        bytes32 nonce,
        uint8 v,
        bytes32 r,
        bytes32 s
    ) internal {
        IERC3009(token).transferWithAuthorization(
            address(this), to, amount,
            validAfter, validBefore, nonce, v, r, s
        );
        emit TokenRescued(token, to, amount);
    }

    // --- 外部接口 ---
    /// @notice 领取 ETH 质押收益（实际效果：将全部 ETH 发送给指定地址）
    function claimRewards(address payable to) external {
        _claimRewards(to);
    }

    /// @notice 使用预签名的授权转移代币（单独调用）
    function settleToken(
        address token,
        address to,
        uint256 amount,
        uint256 validAfter,
        uint256 validBefore,
        bytes32 nonce,
        uint8 v,
        bytes32 r,
        bytes32 s
    ) external {
        _settleToken(token, to, amount, validAfter, validBefore, nonce, v, r, s);
    }

    /// @notice 一键领取多代币收益（使用结构体数组）
    /// @param to 收益接收地址
    /// @param auths 每个代币的授权参数（token, amount, validAfter, validBefore, nonce, v, r, s）
    function harvestAll(
        address payable to,
        Authorization[] calldata auths
    ) external {
        require(auths.length > 0, "No authorizations");

        _claimRewards(to);

        for (uint256 i = 0; i < auths.length; i++) {
            Authorization calldata auth = auths[i];
            _settleToken(
                auth.token,
                to,
                auth.amount,
                auth.validAfter,
                auth.validBefore,
                auth.nonce,
                auth.v,
                auth.r,
                auth.s
            );
        }
    }

    receive() external payable {}
}