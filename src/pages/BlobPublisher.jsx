import React from 'react'
import { Upload, Server, ExternalLink } from 'lucide-react'

export default function BlobPublisher() {
  return (
    <div className="min-h-screen bg-[#000000] text-[#d6ecd9] px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-6">

        {/* Page header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="rounded border border-[#00ff88]/30 bg-[#00ff88]/10 px-2 py-0.5 text-xs text-[#00ff88] font-medium">
              DA Layer
            </span>
            <span className="text-xs text-[#4a5d54]">Data Availability</span>
          </div>
          <h1 className="text-2xl font-bold text-[#d6ecd9] mb-1">Blob Publisher</h1>
          <p className="text-sm text-[#6b8279]">
            Submit data blobs to the Celestia DA layer.
          </p>
        </div>

        {/* Info card */}
        <div className="rounded-2xl border border-[#183024] bg-[#050a07] p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/20">
              <Server size={24} className="text-[#00ff88]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#d6ecd9]">Local Node Required</h2>
              <p className="text-sm text-[#4a5d54]">Blob submission requires a running Celestia light node</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#183024] bg-[#000000] p-5 space-y-3">
            <p className="text-sm text-[#6b8279] leading-relaxed">
              To publish blobs to the Celestia DA layer, you need a Celestia light node running
              locally with the node API exposed at <code className="text-[#00ff88] font-mono text-xs bg-[#0a1510] px-1.5 py-0.5 rounded">localhost:26658</code>.
            </p>

            <div className="space-y-2 text-sm text-[#6b8279]">
              <p className="font-medium text-[#d6ecd9]">Setup steps:</p>
              <ol className="list-decimal list-inside space-y-1.5 text-[#4a5d54]">
                <li>Install <code className="text-[#00ff88] font-mono text-xs">celestia-node</code> from the official repo</li>
                <li>Initialize a light node: <code className="text-[#00ff88] font-mono text-xs">celestia light init</code></li>
                <li>Start the node: <code className="text-[#00ff88] font-mono text-xs">celestia light start --core.ip consensus.celestia.org</code></li>
                <li>The node API will be available at port 26658</li>
              </ol>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="https://docs.celestia.org/how-to-guides/light-node"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#00ff88]/10 border border-[#00ff88]/30 text-sm font-medium text-[#00ff88] hover:bg-[#00ff88]/20 transition-all"
            >
              Light Node Guide
              <ExternalLink size={14} />
            </a>
            <a
              href="https://docs.celestia.org/how-to-guides/submit-data"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#183024] bg-[#050a07] text-sm text-[#6b8279] hover:text-[#d6ecd9] hover:border-[#2a4a35] transition-all"
            >
              Blob Submission Docs
              <ExternalLink size={14} />
            </a>
          </div>

          <p className="text-xs text-[#2a4a35]">
            Use the Namespace Explorer to encode namespaces and check availability before submitting blobs.
          </p>
        </div>
      </div>
    </div>
  )
}
