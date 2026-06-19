from flask import Flask, render_template, jsonify
import urllib.request
import xml.etree.ElementTree as ET

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/notes')
def get_notes():
    url = 'https://docs.cloud.google.com/feeds/bigquery-release-notes.xml'
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            xml_data = response.read()
        
        root = ET.fromstring(xml_data)
        
        # Determine namespaces (Atom feed usually)
        namespaces = {'atom': 'http://www.w3.org/2005/Atom'}
        
        notes = []
        for entry in root.findall('atom:entry', namespaces):
            title = entry.find('atom:title', namespaces)
            title_text = title.text if title is not None else 'No Title'
            
            content = entry.find('atom:content', namespaces)
            content_text = content.text if content is not None else ''
            
            link = entry.find('atom:link', namespaces)
            link_href = link.attrib.get('href', '') if link is not None else ''
            
            updated = entry.find('atom:updated', namespaces)
            updated_text = updated.text if updated is not None else ''
            
            notes.append({
                'title': title_text,
                'content': content_text,
                'link': link_href,
                'updated': updated_text
            })
            
        return jsonify({'status': 'success', 'notes': notes})
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
