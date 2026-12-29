"""Evaluate a trained Stable-Baselines3 pendulum policy."""

import argparse
import os
import sys

import numpy as np

R1_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, R1_ROOT)

from environment.cartpole_env import InvertedPendulumEnv
from stable_baselines3 import PPO, SAC


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("model")
    parser.add_argument("--algorithm", choices=["ppo", "sac"])
    parser.add_argument("--episodes", type=int, default=10)
    parser.add_argument("--render", action="store_true")
    args = parser.parse_args()

    model_path = args.model
    if not os.path.isabs(model_path):
        model_path = os.path.abspath(model_path)

    algorithm = args.algorithm or (
        "ppo" if "ppo_" in os.path.basename(model_path) else "sac"
    )
    model = (PPO if algorithm == "ppo" else SAC).load(
        model_path,
        device="cpu",
    )
    env = InvertedPendulumEnv()

    returns = []
    lengths = []
    for episode in range(args.episodes):
        observation, _ = env.reset()
        episode_return = 0.0
        for length in range(env.max_episode_steps):
            action, _ = model.predict(observation, deterministic=True)
            observation, reward, terminated, truncated, _ = env.step(action)
            episode_return += reward
            if args.render:
                angle = np.arctan2(observation[2], observation[3])
                print(
                    f"episode={episode + 1} step={length + 1} "
                    f"position={observation[0]:+.3f} angle={angle:+.3f}"
                )
            if terminated or truncated:
                lengths.append(length + 1)
                break
        returns.append(episode_return)

    print(
        f"episodes={args.episodes} "
        f"mean_return={sum(returns) / len(returns):.2f} "
        f"mean_length={sum(lengths) / len(lengths):.1f}"
    )


if __name__ == "__main__":
    main()