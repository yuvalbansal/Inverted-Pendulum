"""Continuous-force nonlinear inverted-pendulum environment."""

import gymnasium as gym
import numpy as np
from gymnasium import spaces


class InvertedPendulumEnv(gym.Env):
    metadata = {"render_modes": ["human"], "render_fps": 60}

    def __init__(
        self,
        dt=0.005,
        force_limit=100.0,
        max_episode_steps=2000,
        track_limit=4.0,
    ):
        super().__init__()
        self.dt = dt
        self.force_limit = force_limit
        self.max_episode_steps = max_episode_steps
        self.track_limit = track_limit

        self.cart_mass = 1.0
        self.pole_mass = 0.2
        self.pole_length = 0.5
        self.gravity = 9.81
        self.cart_damping = 0.1
        self.pivot_damping = 0.005
        self.com_length = self.pole_length / 2
        self.pole_inertia = self.pole_mass * self.pole_length**2 / 12

        self.observation_space = spaces.Box(
            low=np.array([-np.inf, -np.inf, -1, -1, -np.inf], dtype=np.float32),
            high=np.array([np.inf, np.inf, 1, 1, np.inf], dtype=np.float32),
            dtype=np.float32,
        )
        self.action_space = spaces.Box(
            low=-1.0, high=1.0, shape=(1,), dtype=np.float32
        )
        self.state = np.zeros(4, dtype=np.float64)
        self.steps = 0

    def reset(self, *, seed=None, options=None):
        super().reset(seed=seed)
        self.state = np.array(
            [
                self.np_random.uniform(-0.15, 0.15),
                self.np_random.uniform(-0.05, 0.05),
                self.np_random.uniform(-0.12, 0.12),
                self.np_random.uniform(-0.05, 0.05),
            ],
            dtype=np.float64,
        )
        self.steps = 0
        return self._observation(), {}

    def step(self, action):
        action = np.clip(np.asarray(action, dtype=np.float32).reshape(-1), -1, 1)[0]
        force = float(action * self.force_limit)

        k1 = self._derivatives(self.state, force)
        k2 = self._derivatives(self.state + 0.5 * self.dt * k1, force)
        k3 = self._derivatives(self.state + 0.5 * self.dt * k2, force)
        k4 = self._derivatives(self.state + self.dt * k3, force)
        self.state = self.state + (self.dt / 6) * (
            k1 + 2 * k2 + 2 * k3 + k4
        )

        _, _, angle, _ = self.state
        angle = float(np.arctan2(np.sin(angle), np.cos(angle)))
        self.state[2] = angle
        self.steps += 1

        position, x_dot, angle, theta_dot = self.state
        upright = abs(angle) < np.deg2rad(30)
        in_track = abs(position) <= self.track_limit
        terminated = not upright or not in_track
        truncated = self.steps >= self.max_episode_steps

        cost = (
            2 * angle**2
            + 0.5 * position**2
            + 0.1 * x_dot**2
            + 0.1 * theta_dot**2
            + 0.0001 * force**2
        )
        reward = float(-cost)
        if terminated:
            reward -= 100
        elif truncated:
            reward += 10

        return self._observation(), reward, terminated, truncated, {"force": force}

    def _derivatives(self, state, force):
        x, x_dot, theta, theta_dot = state
        sin_theta = np.sin(theta)
        cos_theta = np.cos(theta)
        m = self.pole_mass
        M = self.cart_mass
        l = self.com_length
        g = self.gravity
        b = self.cart_damping
        c = self.pivot_damping
        I = self.pole_inertia

        A = M + m
        B = m * l * cos_theta
        D = I + m * l * l
        rhs1 = force - b * x_dot + m * l * theta_dot**2 * sin_theta
        rhs2 = m * g * l * sin_theta - c * theta_dot
        determinant = A * D - B * B
        cart_acceleration = (rhs1 * D - B * rhs2) / determinant
        angular_acceleration = (A * rhs2 - B * rhs1) / determinant
        return np.array(
            [x_dot, cart_acceleration, theta_dot, angular_acceleration],
            dtype=np.float64,
        )

    def _observation(self):
        x, x_dot, theta, theta_dot = self.state
        return np.array(
            [x, x_dot, np.sin(theta), np.cos(theta), theta_dot],
            dtype=np.float32,
        )