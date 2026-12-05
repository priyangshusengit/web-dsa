import type { Algorithm } from '../types';

export const graphAlgorithms: Algorithm[] = [
  {
    id: 'breadth-first-search',
    title: 'Breadth-First Search',
    category: 'graphs',
    difficulty: 'Intermediate',
    summary:
      'Explore a graph level by level using a queue. BFS finds the shortest path in an unweighted graph.',
    analogy:
      'Drop a stone in a pond. Ripples spread outward in rings, reaching everything one step away, then two steps away, and so on. BFS explores a graph in exactly those rings.',
    howItWorks:
      'BFS starts at a source node and marks it visited. It puts the source in a queue. Then it repeatedly removes the front node, records it, and adds all of its unvisited neighbours to the back of the queue. Because the queue is first-in-first-out, all nodes at distance d are processed before any node at distance d + 1, which is what makes BFS find shortest paths in unweighted graphs.',
    steps: [
      'Mark the start node as visited and enqueue it.',
      'While the queue is not empty, remove the node at the front.',
      'Visit/report that node.',
      'Look at each neighbour of the node.',
      'If a neighbour has not been visited, mark it and enqueue it.',
      'Continue until the queue is empty.',
    ],
    complexity: {
      best: 'O(1)',
      average: 'O(V + E)',
      worst: 'O(V + E)',
      space: 'O(V)',
      note: 'Every vertex is enqueued once and every edge is inspected once. Space is O(V) for the queue and visited set. BFS gives shortest paths only when every edge has the same cost.',
    },
    useCases: [
      'Shortest path in unweighted graphs and mazes',
      'Social network “degrees of separation”',
      'Web crawlers and peer-to-peer network discovery',
      'Finding connected components',
    ],
    walkthrough: [
      {
        title: 'A queue keeps things fair',
        detail:
          'New nodes join the back; old nodes leave the front. This first-in-first-out order guarantees that closer nodes are handled first.',
      },
      {
        title: 'Mark early',
        detail:
          'A node is marked visited when it is enqueued, not when it is dequeued. This prevents the same node from being added twice by different neighbours.',
      },
      {
        title: 'Levels become distances',
        detail:
          'The first time BFS reaches a node, it has taken the fewest possible edges from the start. That is why BFS solves unweighted shortest paths.',
      },
      {
        title: 'Visited set is essential',
        detail:
          'Graphs can contain cycles. Without the visited set, BFS could loop forever and enqueue the same node repeatedly.',
      },
    ],
    pseudocode: `procedure bfs(graph, start)
  visited ← {start}
  queue ← [start]
  order ← []
  while queue is not empty do
    node ← dequeue(queue)
    append node to order
    for each neighbour of graph[node] do
      if neighbour not in visited then
        add neighbour to visited
        enqueue(queue, neighbour)
  return order`,
    visualizer: { kind: 'graph', start: 'A' },
    tags: ['graph', 'queue', 'shortest-path', 'traversal'],
    implementations: {
      python: {
        code: `from collections import deque

def bfs(graph, start):
    visited = {start}
    queue = deque([start])
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for neighbour in graph[node]:
            if neighbour not in visited:
                visited.add(neighbour)
                queue.append(neighbour)
    return order

graph = {
    "A": ["B", "C"],
    "B": ["A", "D", "E"],
    "C": ["A", "F"],
    "D": ["B"],
    "E": ["B", "F"],
    "F": ["C", "E"],
}
print(bfs(graph, "A"))`,
        notes: [
          { line: 4, text: 'Mark the start before the loop so it is never enqueued twice.' },
          { line: 5, text: 'deque.popleft() removes from the front in O(1) time.' },
          { line: 9, text: 'Only unvisited neighbours are added, which breaks cycles.' },
        ],
      },
      c: {
        code: `#include <stdio.h>
#include <stdbool.h>

int graph[6][6] = {
    {0,1,1,0,0,0},
    {1,0,0,1,1,0},
    {1,0,0,0,0,1},
    {0,1,0,0,0,0},
    {0,1,0,0,0,0},
    {0,0,1,0,0,0}
};

void bfs(int start) {
    bool visited[6] = {false};
    int queue[6];
    int front = 0, back = 0;
    visited[start] = true;
    queue[back++] = start;
    while (front < back) {
        int node = queue[front++];
        printf("%d ", node);
        for (int next = 0; next < 6; next++) {
            if (graph[node][next] && !visited[next]) {
                visited[next] = true;
                queue[back++] = next;
            }
        }
    }
}

int main(void) {
    bfs(0); /* 0=A,1=B,2=C,3=D,4=E,5=F */
    return 0;
}`,
        notes: [
          { line: 13, text: 'An adjacency matrix represents which nodes are connected.' },
          { line: 19, text: 'Mark the start node visited before enqueuing it.' },
          { line: 21, text: 'Process nodes in FIFO queue order (level by level).' },
          { line: 25, text: 'Enqueue unseen neighbours and mark them visited immediately.' },
        ],
      },
      javascript: {
        code: `function bfs(graph, start) {
  const visited = new Set([start]);
  const queue = [start];
  const order = [];
  while (queue.length > 0) {
    const node = queue.shift();
    order.push(node);
    for (const neighbour of graph[node]) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        queue.push(neighbour);
      }
    }
  }
  return order;
}

const graph = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'F'],
  D: ['B'],
  E: ['B', 'F'],
  F: ['C', 'E'],
};
console.log(bfs(graph, 'A'));`,
        notes: [
          { line: 2, text: 'A Set gives fast membership checks.' },
          { line: 6, text: 'shift() removes the oldest item, giving FIFO order.' },
          { line: 10, text: 'Mark a node when it is queued to avoid duplicates.' },
        ],
      },
      typescript: {
        code: `function bfs(graph: Record<string, string[]>, start: string): string[] {
  const visited = new Set<string>([start]);
  const queue: string[] = [start];
  const order: string[] = [];
  while (queue.length > 0) {
    const node = queue.shift() as string;
    order.push(node);
    for (const neighbour of graph[node]) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        queue.push(neighbour);
      }
    }
  }
  return order;
}

const graph: Record<string, string[]> = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'F'],
  D: ['B'],
  E: ['B', 'F'],
  F: ['C', 'E'],
};
console.log(bfs(graph, 'A'));`,
      },
      java: {
        code: `import java.util.*;

public class Bfs {
    public static List<String> bfs(Map<String, List<String>> graph, String start) {
        Set<String> visited = new HashSet<>();
        Queue<String> queue = new ArrayDeque<>();
        List<String> order = new ArrayList<>();
        visited.add(start);
        queue.add(start);
        while (!queue.isEmpty()) {
            String node = queue.poll();
            order.add(node);
            for (String neighbour : graph.getOrDefault(node, List.of())) {
                if (visited.add(neighbour)) {
                    queue.add(neighbour);
                }
            }
        }
        return order;
    }

    public static void main(String[] args) {
        Map<String, List<String>> graph = new HashMap<>();
        graph.put("A", List.of("B", "C"));
        graph.put("B", List.of("A", "D", "E"));
        graph.put("C", List.of("A", "F"));
        graph.put("D", List.of("B"));
        graph.put("E", List.of("B", "F"));
        graph.put("F", List.of("C", "E"));
        System.out.println(bfs(graph, "A"));
    }
}`,
      },
      cpp: {
        code: `#include <iostream>
#include <vector>
#include <queue>
#include <string>
#include <unordered_map>
#include <unordered_set>
using namespace std;

vector<string> bfs(const unordered_map<string, vector<string>>& graph, const string& start) {
    unordered_set<string> visited{start};
    queue<string> q;
    vector<string> order;
    q.push(start);
    while (!q.empty()) {
        string node = q.front();
        q.pop();
        order.push_back(node);
        for (const string& neighbour : graph.at(node)) {
            if (visited.insert(neighbour).second) {
                q.push(neighbour);
            }
        }
    }
    return order;
}

int main() {
    unordered_map<string, vector<string>> graph = {
        {"A", {"B", "C"}},
        {"B", {"A", "D", "E"}},
        {"C", {"A", "F"}},
        {"D", {"B"}},
        {"E", {"B", "F"}},
        {"F", {"C", "E"}},
    };
    for (const string& node : bfs(graph, "A")) cout << node << " ";
    return 0;
}`,
      },
      go: {
        code: `package main

import "fmt"

func bfs(graph map[string][]string, start string) []string {
	visited := map[string]bool{start: true}
	queue := []string{start}
	order := []string{}
	for len(queue) > 0 {
		node := queue[0]
		queue = queue[1:]
		order = append(order, node)
		for _, neighbour := range graph[node] {
			if !visited[neighbour] {
				visited[neighbour] = true
				queue = append(queue, neighbour)
			}
		}
	}
	return order
}

func main() {
	graph := map[string][]string{
		"A": {"B", "C"},
		"B": {"A", "D", "E"},
		"C": {"A", "F"},
		"D": {"B"},
		"E": {"B", "F"},
		"F": {"C", "E"},
	}
	fmt.Println(bfs(graph, "A"))
}`,
      },
    },
  },
];
