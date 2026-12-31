import * as React from 'react'

type Fallback = { children: React.ReactNode; fallback: () => React.ReactNode; version: string }
export class Boundary extends React.Component<Fallback, { failed?: string }> {
  override state: { failed?: string } = {}
  static getDerivedStateFromError() {
    return { failed: 'error' }
  }
  override componentDidUpdate(previous: Fallback) {
    if (this.state.failed && previous.version !== this.props.version) this.setState({ failed: undefined })
  }
  override render() {
    return this.state.failed ? this.props.fallback() : this.props.children
  }
}
