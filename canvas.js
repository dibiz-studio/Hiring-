export class WorkflowCanvas {
  constructor(containerId, svgId) {
    this.container = document.getElementById(containerId);
    this.svg = document.getElementById(svgId);
    
    // VISUAL CONNECTIONS MAP DEFINITION
    this.connections = [
      { from: "port-start-out", to: "port-read-in" },
      { from: "port-read-out", to: "port-sanitize-in" },
      { from: "port-sanitize-out", to: "port-route-in" },
      
      // THREE PARALLEL BRANCHES OUT OF ROUTER
      { from: "port-route-interview-out", to: "port-port-in", branch: "interview" },
      { from: "port-route-assignment-out", to: "port-assign-in", branch: "assignment" },
      { from: "port-route-rejected-out", to: "port-rej-in", branch: "rejection" },
      
      // THREE CONSOLIDATION PATHS INTO MERGE
      { from: "port-port-out", to: "port-merge-upper-in", branch: "interview" },
      { from: "port-assign-out", to: "port-merge-middle-in", branch: "assignment" },
      { from: "port-rej-out", to: "port-merge-lower-in", branch: "rejection" },
      
      { from: "port-merge-out", to: "port-update-in" },
      { from: "port-update-out", to: "port-summary-in" }
    ];

    window.addEventListener("resize", () => this.draw());
  }

  // PORT POSITION RETRIEVER
  getPortCoords(portId) {
    const port = document.getElementById(portId);
    if (!port) return null;

    const canvasRect = this.container.getBoundingClientRect();
    const portRect = port.getBoundingClientRect();

    const x = portRect.left - canvasRect.left + portRect.width / 2;
    const y = portRect.top - canvasRect.top + portRect.height / 2;

    return { x, y };
  }

  // BEZIER PATH CONVERTER
  getCurvePath(start, end) {
    const dx = Math.abs(end.x - start.x) * 0.5;
    return `M ${start.x} ${start.y} C ${start.x + dx} ${start.y}, ${end.x - dx} ${end.y}, ${end.x} ${end.y}`;
  }

  // DRAW CONNECTIONS AND RENDER MOTION
  draw(activeNodeId = null, activeRowState = null) {
    this.svg.innerHTML = "";
    
    // Clear node card highlighting states
    document.querySelectorAll(".node-card").forEach(node => {
      node.classList.remove("active-node", "completed-node", "failed-node");
    });

    const currentHistory = activeRowState ? activeRowState.history : [];
    const status = activeRowState ? activeRowState.status : null;

    this.connections.forEach((conn, index) => {
      const start = this.getPortCoords(conn.from);
      const end = this.getPortCoords(conn.to);

      if (!start || !end) return;

      // Filter branching lines based on row evaluation decision
      if (activeRowState && conn.branch) {
        if (activeRowState.isQualified) {
          if (status === "Assignment Sent" && conn.branch !== "assignment") return;
          if (status === "Interview Scheduled" && conn.branch !== "interview") return;
          // Fallback if processing
          if (activeRowState.status === "In Progress" && conn.branch === "rejection") return;
        } else {
          if (conn.branch !== "rejection") return;
        }
      }

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      const d = this.getCurvePath(start, end);
      path.setAttribute("d", d);
      path.setAttribute("class", "flow-line");
      path.setAttribute("id", `flow-line-${index}`);

      const nodeA = document.getElementById(conn.from).closest(".node-card");
      const nodeB = document.getElementById(conn.to).closest(".node-card");
      
      const nodeAId = nodeA.id;
      const nodeBId = nodeB.id;

      let isFlowActive = false;
      let isFlowSuccess = false;
      let isFlowFailed = false;

      if (activeNodeId) {
        const activeNodeElement = document.getElementById(activeNodeId);
        if (activeNodeElement) {
          activeNodeElement.classList.add("active-node");
        }

        const indexA = currentHistory.indexOf(nodeAId);
        const indexB = currentHistory.indexOf(nodeBId);

        if (indexA !== -1 && indexB !== -1) {
          isFlowActive = true;
          if (status === "Interview Scheduled" || status === "Assignment Sent" || status === "In Progress") {
            isFlowSuccess = true;
          } else {
            isFlowFailed = true;
          }
        }

        // Fire flying animation particles
        if (activeNodeId === nodeBId && indexA !== -1) {
          isFlowActive = true;
          this.spawnParticle(d, isFlowFailed ? "failed" : "success");
        }
      }

      if (isFlowActive) {
        path.classList.add("active-flow");
        if (isFlowSuccess) path.classList.add("success-flow");
        if (isFlowFailed) path.classList.add("failed-flow");
      }

      this.svg.appendChild(path);
    });

    // Color history nodes
    if (activeRowState) {
      currentHistory.forEach(historyNodeId => {
        const node = document.getElementById(historyNodeId);
        if (node && historyNodeId !== activeNodeId) {
          if (status === "Interview Scheduled" || status === "Assignment Sent") {
            node.classList.add("completed-node");
          } else if (status === "Rejected" || status === "Error — Invalid Email") {
            node.classList.add("failed-node");
          } else {
            node.classList.add("completed-node");
          }
        }
      });
    }
  }

  spawnParticle(pathString, type) {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");

    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("r", "5");
    circle.setAttribute("class", "flow-particle");
    circle.style.fill = type === "failed" ? "var(--accent-red)" : "var(--accent-cyan)";

    const animate = document.createElementNS("http://www.w3.org/2000/svg", "animateMotion");
    animate.setAttribute("path", pathString);
    animate.setAttribute("dur", "0.6s");
    animate.setAttribute("repeatCount", "1");
    animate.setAttribute("fill", "freeze");

    circle.appendChild(animate);
    group.appendChild(circle);
    this.svg.appendChild(group);

    setTimeout(() => {
      if (group && group.parentNode) {
        group.parentNode.removeChild(group);
      }
    }, 650);
  }
}
