"""Train a PPO agent for continuous-force pendulum balancing."""

import argparse
import os
import sys

R1_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, R1_ROOT)

from environment.cartpole_env import InvertedPendulumEnv
from stable_baselines3 import PPO
from stable_baselines3.common.monitor import Monitor


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--timesteps", type=int, default=1_000_000)
    parser.add_argument(
        "--output",
        default=os.path.join(R1_ROOT, "models", "ppo_pendulum"),
    )
    args = parser.parse_args()

    os.makedirs(os.path.dirname(args.output), exist_ok=True)
    env = Monitor(InvertedPendulumEnv())
    model = PPO(
        "MlpPolicy", env,
        learning_rate=3e-4, n_steps=2048, batch_size=64, n_epochs=10,
        gamma=0.995, gae_lambda=0.95, ent_coef=0.005, clip_range=0.2,
        policy_kwargs=dict(net_arch=[128, 128]),
        tensorboard_log=os.path.join(R1_ROOT, "logs"),
        verbose=1, seed=42, device="cpu",
    )
    model.learn(total_timesteps=args.timesteps, progress_bar=False)
    model.save(args.output)
    env.close()


if __name__ == "__main__":
    main()