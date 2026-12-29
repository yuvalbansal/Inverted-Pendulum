# Reinforcement Learning

This folder contains a continuous-force nonlinear inverted-pendulum Gymnasium environment and PPO/SAC training scripts.

The observation is `[cart position, cart velocity, sin(angle), cos(angle), angular velocity]`, with angle `0` upright. Actions in `[-1, 1]` are scaled to `±100 N`.

Install:

```bash
python -m pip install -r r1-training/requirements.txt
```

Train PPO:

```bash
python r1-training/training/train_ppo.py --timesteps 1000000
```

Train SAC:

```bash
python r1-training/training/train_sac.py --timesteps 500000
```

Evaluate:

```bash
python r1-training/evaluation/evaluate.py r1-training/models/ppo_pendulum --algorithm ppo
python r1-training/evaluation/evaluate.py r1-training/models/sac_pendulum --algorithm sac
```
