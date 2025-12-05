import React, { useState, useEffect } from 'react';

const BootupScreen = () => {
    const [lineIndex, setLineIndex] = useState(0);
    
    // The "bootup log" sequence
    const bootLines = [
        "INITIATING DEVSPHERE NODE ACCESS...",
        "STATUS: Verifying Kernel Modules [OK]",
        "STATUS: Establishing Firebase Connection [SYNCED]",
        "STATUS: Checking Cloudinary Asset Link [SECURE]",
        "LOG: Applying Sleek Future Dark Theme...",
        "LOG: Enabling UI/UX protocols...",
        "COMMAND: Access granted. Starting System Render...",
        "BOOTUP COMPLETE. Welcome, Administrator."
    ];

    useEffect(() => {
        // Interval to simulate typing/log output
        if (lineIndex < bootLines.length) {
            const timer = setTimeout(() => {
                setLineIndex(lineIndex + 1);
            }, 300); // Speed of text display
            return () => clearTimeout(timer);
        }
    }, [lineIndex]);

    return (
        <div 
            className="bootup-screen d-flex flex-column justify-content-center align-items-center"
        >
            <div className="terminal-log p-4">
                {bootLines.slice(0, lineIndex).map((line, index) => (
                    <p key={index} className="log-line">
                        {line}
                    </p>
                ))}
                
                {/* Simulated blinking cursor on the last displayed line */}
                {lineIndex < bootLines.length && (
                    <p className="log-line current-line">
                        {bootLines[lineIndex].substring(0, 5)}...<span className="cursor">█</span>
                    </p>
                )}
            </div>
        </div>
    );
};

export default BootupScreen;