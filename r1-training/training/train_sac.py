"""Train a SAC agent for continuous-force pendulum balancing."""

import argparse
import os
import sys

R1_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, R1_ROOT)

from environment.cartpole_env import InvertedPendulumEnv
from stable_baselines3 import SAC
from stable_baselines3.common.monitor import Monitor


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--timesteps", type=int, default=500_000)
    parser.add_argument(
        "--output",
        default=os.path.join(R1_ROOT, "models", "sac_pendulum"),
    )
    args = parser.parse_args()

    os.makedirs(os.path.dirname(args.output), exist_ok=True)
    env = Monitor(InvertedPendulumEnv())
    model = SAC(
        "MlpPolicy", env,
        learning_rate=3e-4, buffer_size=200_000, learning_starts=10_000,
        batch_size=256, tau=0.005, gamma=0.995, train_freq=1,
        gradient_steps=1, policy_kwargs=dict(net_arch=[256, 256]),
        tensorboard_log=os.path.join(R1_ROOT, "logs"),
        verbose=1, seed=42, device="cpu",
    )
    model.learn(total_timesteps=args.timesteps, progress_bar=False)
    model.save(args.output)
    env.close()


if __name__ == "__main__":
    main()