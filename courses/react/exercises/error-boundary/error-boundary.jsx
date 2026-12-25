import { Component } from "react";

export class ErrorBoundary extends Component {
  render() {
    return this.props.children;
  }
}
