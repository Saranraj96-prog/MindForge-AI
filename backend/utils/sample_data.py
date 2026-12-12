# Pre-loaded sample educational documents for MindForge AI Workspace

SAMPLE_DOCUMENTS = [
    {
        "id": "doc-ml-101",
        "title": "Machine Learning & Neural Networks Guide.pdf",
        "category": "Artificial Intelligence",
        "file_type": "pdf",
        "upload_date": "2026-08-01",
        "size_kb": 1240,
        "progress": 85,
        "study_time_minutes": 110,
        "content": """
# Machine Learning Fundamentals and Neural Network Architectures

## Executive Summary
Machine learning (ML) is a subfield of artificial intelligence that focuses on building systems that learn from data, improve performance over time, and make accurate predictions without explicit programming. Supervised learning algorithms rely on labeled datasets, while unsupervised learning discovers latent patterns and clusters in unlabeled data.

## Key Concepts
1. Gradient Descent: An optimization algorithm used to minimize the loss function by iteratively updating model parameters in the direction of steepest descent.
2. Convolutional Neural Networks (CNNs): Deep learning architectures specialized for visual spatial analysis, feature extraction, and computer vision tasks.
3. Transformer Architecture: Attention-mechanism based models that process sequential data in parallel, underpinning modern Large Language Models (LLMs).

## Important Formulas
- Mean Squared Error (MSE): MSE = (1 / n) * \u2211 (y_i - \u0177_i)^2
- Softmax Function: P(y = c | x) = exp(z_c) / \u2211 exp(z_j)
- Learning Rate Update: \u03b8_new = \u03b8_old - \u03b1 * \u2207L(\u03b8)

## Revision Notes
- Overfitting occurs when a model learns noise in training data; mitigate with L1/L2 regularization and Dropout.
- Cross-validation split (e.g. 5-fold) ensures robust out-of-sample generalization metrics.

## Code Implementation
```python
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def compute_loss(y_true, y_pred):
    epsilon = 1e-15
    y_pred = np.clip(y_pred, epsilon, 1 - epsilon)
    return -np.mean(y_true * np.log(y_pred) + (1 - y_true) * np.log(1 - y_pred))
```
        """
    },
    {
        "id": "doc-qc-202",
        "title": "Quantum Computing & Qubit Mechanics.pptx",
        "category": "Quantum Physics",
        "file_type": "pptx",
        "upload_date": "2026-08-04",
        "size_kb": 3450,
        "progress": 40,
        "study_time_minutes": 65,
        "content": """
# Quantum Computing and Quantum Information Science

## Overview
Quantum computing leverages the principles of quantum mechanics—superposition, entanglement, and interference—to process complex information exponentially faster than classical supercomputers for specific computational classes (e.g., Shor's algorithm, Grover's search).

## Core Concepts
1. Qubit Superposition: Unlike classical bits constrained to state 0 or 1, a qubit exists in a linear combination of both basis states |\u03c8\u27e9 = \u03b1|0\u27e9 + \u03b2|1\u27e9 where |\u03b1|^2 + |\u03b2|^2 = 1.
2. Quantum Entanglement: A physical phenomenon where quantum states of two or more particles become intertwined, such that measuring one instantly determines the state of another regardless of distance.
3. Bloch Sphere: A geometrical representation of the pure state space of a two-level quantum mechanical system.

## Important Formulas
- Qubit Superposition State: |\u03c8\u27e9 = \u03b1|0\u27e9 + \u03b2|1\u27e9
- Hadamard Gate Matrix: H = (1 / \u221a2) * [[1, 1], [1, -1]]

## Revision Notes
- Hadamard gate transforms basis states into equal superposition.
- Decoherence represents quantum state loss due to environmental noise.
        """
    },
    {
        "id": "doc-dsa-303",
        "title": "Data Structures & Algorithmic Complexity.docx",
        "category": "Computer Science",
        "file_type": "docx",
        "upload_date": "2026-08-06",
        "size_kb": 890,
        "progress": 60,
        "study_time_minutes": 80,
        "content": """
# Data Structures and Algorithmic Analysis

## Overview
Efficient software systems rely on choosing optimal data structures (Arrays, Linked Lists, Binary Search Trees, Heaps, Hash Tables) and algorithms measured via Big-O notation for time and space complexity.

## Key Concepts
1. Time Complexity: Asymptotic upper bound of runtime execution relative to input size N (e.g. O(1), O(log N), O(N), O(N log N), O(N^2)).
2. Hash Table Collisions: Resolved using Chaining (linked lists at bucket indices) or Open Addressing (linear/quadratic probing).
3. Self-Balancing Trees: AVL and Red-Black trees maintain O(log N) search, insertion, and deletion by performing tree rotations.

## Revision Notes
- Binary Search requires sorted input arrays and executes in O(log N) time.
- QuickSort average runtime is O(N log N), worst-case O(N^2) without randomized pivot choice.
        """
    }
]
